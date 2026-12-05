import { Injectable, OnDestroy, inject, signal } from '@angular/core';
import { Observable, Subscription, fromEvent, of, timer } from 'rxjs';
import { catchError, filter, map, switchMap, tap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { AppService } from './app.service';
import { LocalService } from './local.service';
import { ConstantData } from './constant-data';
import { NotificationItemModel, RequestModel } from './interface';

export interface NotificationListQuery {
  Take?: number;
  Skip?: number;
  OnlyUnread?: boolean;
  NotificationType?: number;
  SearchText?: string;
  ForceSync?: boolean;
}

export interface NotificationListResult {
  NotificationList: NotificationItemModel[];
  UnreadCount: number;
  TotalCount: number;
  Message: string;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationStateService implements OnDestroy {
  private appService = inject(AppService);
  private localService = inject(LocalService);
  private toastr = inject(ToastrService);

  readonly dropdownNotifications = signal<NotificationItemModel[]>([]);
  readonly unreadCount = signal<number>(0);
  readonly loading = signal<boolean>(false);
  readonly version = signal<number>(0);

  private activeStaffLoginId = 0;
  private lastSeenNotificationId = 0;
  private hasInitialLoad = false;
  private pollSub?: Subscription;
  private visibilitySub?: Subscription;

  startPolling(staffLoginId: number): void {
    if (!staffLoginId || staffLoginId <= 0) return;

    if (this.activeStaffLoginId === staffLoginId && this.pollSub && !this.pollSub.closed) {
      return;
    }

    this.stopPolling();
    this.activeStaffLoginId = staffLoginId;
    this.hasInitialLoad = false;
    this.lastSeenNotificationId = 0;

    this.pollSub = timer(0, 30000)
      .pipe(
        filter(() => typeof document === 'undefined' || !document.hidden),
        switchMap(() => this.fetchDropdown$(false))
      )
      .subscribe();

    if (typeof document !== 'undefined') {
      this.visibilitySub = fromEvent(document, 'visibilitychange')
        .pipe(
          filter(() => !document.hidden && this.activeStaffLoginId > 0),
          switchMap(() => this.fetchDropdown$(false))
        )
        .subscribe();
    }
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
    this.visibilitySub?.unsubscribe();
    this.visibilitySub = undefined;
    this.activeStaffLoginId = 0;
    this.hasInitialLoad = false;
    this.lastSeenNotificationId = 0;
    this.dropdownNotifications.set([]);
    this.unreadCount.set(0);
  }

  refreshNow(forceSync = false): void {
    if (this.activeStaffLoginId <= 0) return;
    this.fetchDropdown$(forceSync).subscribe();
  }

  fetchList(query: NotificationListQuery = {}): Observable<NotificationListResult> {
    const staffLoginId = this.resolveStaffLoginId();
    if (staffLoginId <= 0) {
      return of({
        NotificationList: [],
        UnreadCount: 0,
        TotalCount: 0,
        Message: 'Staff login missing',
      });
    }

    const payload: RequestModel = {
      request: this.localService
        .encrypt(
          JSON.stringify({
            StaffLoginId: staffLoginId,
            Take: query.Take ?? 20,
            Skip: query.Skip ?? 0,
            OnlyUnread: !!query.OnlyUnread,
            NotificationType: query.NotificationType ?? 0,
            SearchText: query.SearchText ?? '',
            ForceSync: !!query.ForceSync,
          })
        )
        .toString(),
    };

    return this.appService.getNotificationList(payload).pipe(
      map((res: any) => ({
        NotificationList: Array.isArray(res?.NotificationList) ? res.NotificationList : [],
        UnreadCount: typeof res?.UnreadCount === 'number' ? res.UnreadCount : 0,
        TotalCount: typeof res?.TotalCount === 'number' ? res.TotalCount : 0,
        Message: res?.Message || '',
      }))
    );
  }

  markAsRead(item: NotificationItemModel): void {
    const staffLoginId = this.resolveStaffLoginId();
    if (!item || item.IsRead || staffLoginId <= 0) return;

    this.dropdownNotifications.update((list) =>
      list.map((n) =>
        n.NotificationRecipientId === item.NotificationRecipientId ? { ...n, IsRead: true } : n
      )
    );
    this.unreadCount.update((c) => Math.max(0, c - 1));
    this.version.update((v) => v + 1);

    const payload: RequestModel = {
      request: this.localService
        .encrypt(
          JSON.stringify({
            StaffLoginId: staffLoginId,
            NotificationRecipientId: item.NotificationRecipientId,
          })
        )
        .toString(),
    };

    this.appService.markNotificationRead(payload).subscribe({
      next: (res: any) => {
        if (res?.Message === ConstantData.SuccessMessage && typeof res?.UnreadCount === 'number') {
          this.unreadCount.set(res.UnreadCount);
        }
      },
      error: () => {},
    });
  }

  markAllAsRead(): Observable<boolean> {
    const staffLoginId = this.resolveStaffLoginId();
    if (staffLoginId <= 0) return of(false);

    this.dropdownNotifications.update((list) => list.map((n) => ({ ...n, IsRead: true })));
    this.unreadCount.set(0);
    this.version.update((v) => v + 1);

    const payload: RequestModel = {
      request: this.localService.encrypt(JSON.stringify({ StaffLoginId: staffLoginId })).toString(),
    };

    return this.appService.markAllNotificationsRead(payload).pipe(
      map((res: any) => res?.Message === ConstantData.SuccessMessage),
      catchError(() => of(false))
    );
  }

  deleteNotification(item: NotificationItemModel): Observable<boolean> {
    const staffLoginId = this.resolveStaffLoginId();
    if (!item || staffLoginId <= 0) return of(false);

    const wasUnread = !item.IsRead;
    this.dropdownNotifications.update((list) =>
      list.filter((n) => n.NotificationRecipientId !== item.NotificationRecipientId)
    );
    if (wasUnread) {
      this.unreadCount.update((c) => Math.max(0, c - 1));
    }
    this.version.update((v) => v + 1);

    const payload: RequestModel = {
      request: this.localService
        .encrypt(
          JSON.stringify({
            StaffLoginId: staffLoginId,
            NotificationRecipientId: item.NotificationRecipientId,
          })
        )
        .toString(),
    };

    return this.appService.deleteNotification(payload).pipe(
      tap((res: any) => {
        if (res?.Message === ConstantData.SuccessMessage && typeof res?.UnreadCount === 'number') {
          this.unreadCount.set(res.UnreadCount);
        }
      }),
      map((res: any) => res?.Message === ConstantData.SuccessMessage),
      catchError(() => of(false))
    );
  }

  formatTimeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const timestamp = new Date(dateStr).getTime();
    if (isNaN(timestamp)) return '';

    const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 60) return 'Just now';

    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} min ago`;

    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return diffHour === 1 ? '1 hour ago' : `${diffHour} hours ago`;

    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 30) return diffDay === 1 ? '1 day ago' : `${diffDay} days ago`;

    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  private fetchDropdown$(forceSync: boolean): Observable<void> {
    this.loading.set(true);
    return this.fetchList({ Take: 15, Skip: 0, ForceSync: forceSync }).pipe(
      tap((result) => {
        if (result.Message === ConstantData.SuccessMessage) {
          const list = result.NotificationList;
          const maxId = list.reduce((max, item) => Math.max(max, item.NotificationId), 0);

          if (this.hasInitialLoad && maxId > this.lastSeenNotificationId) {
            const latestUnread = list.find(
              (n) => n.NotificationId > this.lastSeenNotificationId && !n.IsRead
            );
            if (latestUnread) {
              this.toastr.info(latestUnread.Message, latestUnread.Title);
            }
          }

          if (maxId > this.lastSeenNotificationId) {
            this.lastSeenNotificationId = maxId;
          }
          this.hasInitialLoad = true;
          this.dropdownNotifications.set(list);
          this.unreadCount.set(result.UnreadCount);
          this.version.update((v) => v + 1);
        }
        this.loading.set(false);
      }),
      map(() => void 0),
      catchError(() => {
        this.loading.set(false);
        return of(void 0);
      })
    );
  }

  private resolveStaffLoginId(): number {
    if (this.activeStaffLoginId > 0) return this.activeStaffLoginId;
    try {
      const detail = this.localService.getEmployeeDetail();
      return detail?.StaffLoginId ? Number(detail.StaffLoginId) : 0;
    } catch {
      return 0;
    }
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }
}

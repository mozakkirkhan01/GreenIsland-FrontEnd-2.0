import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ConstantData } from '../../utils/constant-data';
import { NotificationType } from '../../utils/enum';
import { NotificationItemModel } from '../../utils/interface';
import { NotificationStateService } from '../../utils/notification.service';
import { Progress } from '../../component/progress/progress';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, Progress],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css',
})
export class Notifications implements OnInit {
  private router = inject(Router);
  private toastr = inject(ToastrService);
  public notificationService = inject(NotificationStateService);

  readonly loading = signal<boolean>(false);
  readonly items = signal<NotificationItemModel[]>([]);
  readonly totalCount = signal<number>(0);

  readonly activeTab = signal<'all' | 'unread'>('all');
  readonly selectedType = signal<number>(0);
  searchText = '';
  readonly pageIndex = signal<number>(0);
  readonly pageSize = 20;

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalCount() / this.pageSize))
  );

  readonly typeOptions = [
    { value: 0, label: 'All Types' },
    { value: NotificationType.NewQuery, label: 'New Inquiries' },
    { value: NotificationType.BookingConfirmed, label: 'Confirmed Bookings' },
    { value: NotificationType.BookingOnHold, label: 'On Hold Bookings' },
    { value: NotificationType.PaymentReceived, label: 'Payments Received' },
    { value: NotificationType.PaymentDue, label: 'Payment Due Alerts' },
    { value: NotificationType.UpcomingDeparture, label: 'Upcoming Departures' },
    { value: NotificationType.StatusChanged, label: 'Status Updates' },
  ];

  constructor() {
    effect(() => {
      if (this.notificationService.unreadCount() === 0 && this.items().some((x) => !x.IsRead)) {
        this.items.update((list) => list.map((x) => ({ ...x, IsRead: true })));
      }
    });
  }

  ngOnInit(): void {
    this.loadNotifications(true);
  }

  loadNotifications(forceSync = false): void {
    this.loading.set(true);
    this.notificationService
      .fetchList({
        Take: this.pageSize,
        Skip: this.pageIndex() * this.pageSize,
        OnlyUnread: this.activeTab() === 'unread',
        NotificationType: this.selectedType(),
        SearchText: this.searchText,
        ForceSync: forceSync,
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          if (res.Message === ConstantData.SuccessMessage) {
            this.items.set(res.NotificationList);
            this.totalCount.set(res.TotalCount);
            this.notificationService.unreadCount.set(res.UnreadCount);
          } else if (res.Message) {
            this.toastr.error(res.Message);
          }
        },
        error: () => {
          this.loading.set(false);
          this.toastr.error('Unable to load notifications.');
        },
      });
  }

  setTab(tab: 'all' | 'unread'): void {
    if (this.activeTab() === tab) return;
    this.activeTab.set(tab);
    this.pageIndex.set(0);
    this.loadNotifications();
  }

  onTypeChange(val: number): void {
    this.selectedType.set(Number(val) || 0);
    this.pageIndex.set(0);
    this.loadNotifications();
  }

  onSearch(): void {
    this.pageIndex.set(0);
    this.loadNotifications();
  }

  clearSearch(): void {
    this.searchText = '';
    this.pageIndex.set(0);
    this.loadNotifications();
  }

  refresh(): void {
    this.loadNotifications(true);
    this.notificationService.refreshNow(true);
  }

  markRead(item: NotificationItemModel, event?: Event): void {
    if (event) event.stopPropagation();
    if (item.IsRead) return;

    this.notificationService.markAsRead(item);
    this.items.update((list) =>
      this.activeTab() === 'unread'
        ? list.filter((n) => n.NotificationRecipientId !== item.NotificationRecipientId)
        : list.map((n) =>
            n.NotificationRecipientId === item.NotificationRecipientId ? { ...n, IsRead: true } : n
          )
    );
    if (this.activeTab() === 'unread') {
      this.totalCount.update((c) => Math.max(0, c - 1));
    }
  }

  openItem(item: NotificationItemModel): void {
    this.markRead(item);
    if (item.ActionUrl) {
      this.router.navigateByUrl(item.ActionUrl);
    }
  }

  markAllRead(): void {
    this.notificationService.markAllAsRead().subscribe((ok) => {
      if (ok) {
        this.toastr.success('All notifications marked as read');
        if (this.activeTab() === 'unread') {
          this.items.set([]);
          this.totalCount.set(0);
        } else {
          this.items.update((list) => list.map((n) => ({ ...n, IsRead: true })));
        }
      }
    });
  }

  dismiss(item: NotificationItemModel, event: Event): void {
    event.stopPropagation();
    this.notificationService.deleteNotification(item).subscribe((ok) => {
      if (ok) {
        this.items.update((list) =>
          list.filter((n) => n.NotificationRecipientId !== item.NotificationRecipientId)
        );
        this.totalCount.update((c) => Math.max(0, c - 1));
      }
    });
  }

  prevPage(): void {
    if (this.pageIndex() <= 0) return;
    this.pageIndex.update((p) => p - 1);
    this.loadNotifications();
  }

  nextPage(): void {
    if (this.pageIndex() + 1 >= this.totalPages()) return;
    this.pageIndex.update((p) => p + 1);
    this.loadNotifications();
  }

  getTypeLabel(type: number): string {
    return this.typeOptions.find((t) => t.value === type)?.label || 'Notification';
  }
}

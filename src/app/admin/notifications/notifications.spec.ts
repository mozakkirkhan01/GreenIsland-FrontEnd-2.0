import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { vi } from 'vitest';
import { Notifications } from './notifications';
import { NotificationStateService } from '../../utils/notification.service';
import { ConstantData } from '../../utils/constant-data';

describe('Notifications', () => {
  let component: Notifications;
  let fixture: ComponentFixture<Notifications>;

  const mockItems = [
    {
      NotificationRecipientId: 101,
      NotificationId: 1,
      NotificationType: 2,
      Title: 'New Booking Confirmed',
      Message: 'Mr. Rajesh Kumar booked Andaman package',
      IconClass: 'bx bx-calendar-check',
      ColorClass: 'bg-primary',
      ActionUrl: '/agent/query-convert/25',
      IsRead: false,
      CreatedOn: new Date().toISOString(),
    },
  ];

  const mockNotificationService = {
    unreadCount: signal(1),
    dropdownNotifications: signal(mockItems),
    loading: signal(false),
    version: signal(0),
    fetchList: vi.fn(() =>
      of({
        NotificationList: mockItems,
        UnreadCount: 1,
        TotalCount: 1,
        Message: ConstantData.SuccessMessage,
      })
    ),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(() => of(true)),
    deleteNotification: vi.fn(() => of(true)),
    refreshNow: vi.fn(),
    formatTimeAgo: vi.fn(() => 'Just now'),
  };

  const mockToastr = {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    mockNotificationService.unreadCount.set(1);

    await TestBed.configureTestingModule({
      imports: [Notifications],
      providers: [
        provideRouter([]),
        { provide: NotificationStateService, useValue: mockNotificationService },
        { provide: ToastrService, useValue: mockToastr },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Notifications);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load notifications', () => {
    expect(component).toBeTruthy();
    expect(mockNotificationService.fetchList).toHaveBeenCalled();
    expect(component.items().length).toBe(1);
    expect(component.totalCount()).toBe(1);
  });

  it('should filter unread tab and mark item read', () => {
    component.markRead(mockItems[0]);
    expect(mockNotificationService.markAsRead).toHaveBeenCalledWith(mockItems[0]);
    expect(component.items()[0].IsRead).toBe(true);

    component.setTab('unread');
    expect(mockNotificationService.fetchList).toHaveBeenLastCalledWith(
      expect.objectContaining({ OnlyUnread: true, Skip: 0 })
    );
  });
});

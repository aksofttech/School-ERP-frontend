/**
 * Notifications service for handling the bell icon and user alerts
 */

import { apiClient } from '@/utils/api-client';

class NotificationsService {
  /**
   * Get recent notifications for the logged-in user
   */
  async getNotifications(limit: number = 20) {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    const response: any = await apiClient.get('/notifications', {
      params: { limit: safeLimit, page: 1 },
    });
    if (Array.isArray(response)) return response;
    return response?.data || [];
  }

  /**
   * Get only unread notifications (useful for bell icon count)
   */
  async getUnreadCount() {
    const response: any = await apiClient.get('/notifications/unread', {
      params: { limit: 10, page: 1 },
    });
    if (Array.isArray(response)) return response.length;
    return response?.meta?.total ?? response?.data?.length ?? 0;
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(id: string) {
    const response = await apiClient.patch(`/notifications/${id}/read`, {});
    return (response as any).data || response;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead() {
    const response = await apiClient.patch('/notifications/read-all', {});
    return (response as any).data || response;
  }
}

export const notificationsService = new NotificationsService();

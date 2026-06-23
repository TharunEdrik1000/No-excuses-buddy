import { Notification } from 'electron';
import * as path from 'path';

export class NotificationHelper {
  private static lastNotificationTime = 0;
  private static cooldownMs = 2000; // prevent overlapping notifications within 2 seconds

  /**
   * Shows a native Windows toast notification.
   * @param title Title of the toast
   * @param body Body message (AI scolding/praise)
   */
  public static showNotification(title: string, body: string): void {
    const now = Date.now();
    if (now - this.lastNotificationTime < this.cooldownMs) {
      return; // rate limit notifications
    }
    
    this.lastNotificationTime = now;
    
    // Path to mascot icon
    const iconPath = path.join(__dirname, '../../extension/icons/icon128.png');

    try {
      const notification = new Notification({
        title: title,
        body: body,
        icon: iconPath,
        silent: false // plays default Windows notification sound
      });

      notification.on('click', () => {
        console.log('DuoFocusBuddy: Notification clicked');
      });

      notification.show();
    } catch (e) {
      console.error('DuoFocusBuddy: Failed to show system notification:', e);
    }
  }
}

export default NotificationHelper;

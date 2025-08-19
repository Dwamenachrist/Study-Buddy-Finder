import { Alert } from 'react-native';

export const NotificationTypes = {
  NEW_MESSAGE: 'new_message',
  STUDY_SESSION: 'study_session',
  MATCH_FOUND: 'match_found',
  GROUP_INVITE: 'group_invite',
  SESSION_REMINDER: 'session_reminder'
};

// Simple in-memory notification store for demo
let notificationStore = [];
let notificationListeners = [];

export const createNotification = (type, title, message, data = {}) => {
  const notification = {
    id: Date.now().toString(),
    type,
    title,
    message,
    data,
    timestamp: new Date(),
    isRead: false
  };
  
  notificationStore.unshift(notification);
  
  // Notify all listeners
  notificationListeners.forEach(callback => callback(notificationStore));
  
  // Show alert for immediate feedback
  Alert.alert(title, message);
  
  return notification.id;
};

export const getNotifications = () => {
  return [...notificationStore];
};

export const subscribeToNotifications = (callback) => {
  notificationListeners.push(callback);
  
  // Return unsubscribe function
  return () => {
    notificationListeners = notificationListeners.filter(listener => listener !== callback);
  };
};

export const markNotificationAsRead = (notificationId) => {
  const notification = notificationStore.find(n => n.id === notificationId);
  if (notification) {
    notification.isRead = true;
    notificationListeners.forEach(callback => callback(notificationStore));
  }
};

export const clearAllNotifications = () => {
  notificationStore = [];
  notificationListeners.forEach(callback => callback(notificationStore));
};

export const getUnreadCount = () => {
  return notificationStore.filter(n => !n.isRead).length;
};

// Demo notifications
export const createSampleNotifications = () => {
  const notifications = [
    {
      type: NotificationTypes.NEW_MESSAGE,
      title: '💬 New Message',
      message: 'Michael Owusu sent you a message in DCIT 302 Study Group'
    },
    {
      type: NotificationTypes.MATCH_FOUND,
      title: '🎯 New Study Match!',
      message: 'Jennifer Boateng is a perfect match for DCIT 301'
    },
    {
      type: NotificationTypes.SESSION_REMINDER,
      title: '⏰ Study Session Reminder',
      message: 'Your DCIT 302 study session starts in 30 minutes'
    }
  ];
  
  notifications.forEach(notif => {
    createNotification(notif.type, notif.title, notif.message);
  });
};

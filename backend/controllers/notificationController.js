import Notification from '../models/Notification.js';

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });

    const mappedNotifications = notifications.map((notif) => ({
      id: notif._id,
      type: notif.type,
      message: notif.message,
      read: notif.read
    }));

    return res.status(200).json({
      notifications: mappedNotifications
    });
  } catch (error) {
    return res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: error.message
      }
    });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({
        error: {
          code: 'NOTIFICATION_NOT_FOUND',
          message: 'No notification found with this ID.'
        }
      });
    }

    // Ownership check: User must own the notification
    if (notification.userId.toString() !== req.user.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied. You can only modify your own notifications.'
        }
      });
    }

    notification.read = true;
    await notification.save();

    return res.status(200).json({
      id: notification._id,
      read: true
    });
  } catch (error) {
    return res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: error.message
      }
    });
  }
};

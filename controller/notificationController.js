const Notification = require('../model/notification');

// ✅ Add Notification
exports.createNotification = async (req, res) => {
  try {
    const { title, message, image } = req.body;
    const notification = await Notification.create({ title, message, image });
    res.status(201).json({ message: 'Notification created successfully', notification });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Get All Notifications
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Get Single Notification
exports.getNotificationById = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Update Notification
exports.updateNotification = async (req, res) => {
  try {
    const { title, message, image, isRead } = req.body;
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { title, message, image, isRead },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    res.json({ message: 'Notification updated', notification });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Delete Notification
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

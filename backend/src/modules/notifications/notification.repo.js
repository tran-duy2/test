import Notification from "./notification.schema.js";

async function create(data) {
  return Notification.create(data);
}

async function listByRecipient(recipientId, { page = 1, limit = 20, type, isRead } = {}) {
  const skip = (page - 1) * limit;
  const query = { recipientId };
  if (type) {
    query.type = type;
  }
  if (typeof isRead === "boolean") {
    query.isRead = isRead;
  }
  const [items, total] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(query),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / limit),
  };
}

async function countUnreadByRecipient(recipientId) {
  return Notification.countDocuments({ recipientId, isRead: false });
}

async function findById(id) {
  return Notification.findById(id);
}

async function markRead(id) {
  return Notification.findByIdAndUpdate(
    id,
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
    { new: true, runValidators: true }
  );
}

async function markAllReadByRecipient(recipientId) {
  return Notification.updateMany(
    { recipientId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );
}

export const notificationRepo = {
  create,
  listByRecipient,
  countUnreadByRecipient,
  findById,
  markRead,
  markAllReadByRecipient,
};

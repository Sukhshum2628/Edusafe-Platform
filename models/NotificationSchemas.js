const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// UserPushToken: Stores a user's push notification token from their device.
const UserPushTokenSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        token: { type: String, required: true }, // ExponentPushToken[...]
        platform: { type: String, enum: ["ios", "android", "unknown"], default: "unknown" },
        enabled: { type: Boolean, default: true },
        lastUsedAt: { type: Date, default: null }
    },
    { timestamps: true }
);
UserPushTokenSchema.index({ userId: 1, token: 1 }, { unique: true });
const UserPushToken = model("UserPushToken", UserPushTokenSchema);

// UserNotificationPrefs: Stores a user's preferences for receiving different types of notifications.
const UserNotificationPrefsSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", unique: true },
        assignments: { type: Boolean, default: true },
        reminders: { type: Boolean, default: true },
        announcements: { type: Boolean, default: true }
    },
    { timestamps: true }
);
const UserNotificationPrefs = model("UserNotificationPrefs", UserNotificationPrefsSchema);

// UserNotification: Stores individual notifications for the "inbox" and polling.
const UserNotificationSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        title: { type: String, required: true },
        body: { type: String, default: "" },
        data: { type: Schema.Types.Mixed, default: {} },
        read: { type: Boolean, default: false },
        sentAt: { type: Date, default: Date.now }
    },
    { timestamps: true }
);
UserNotificationSchema.index({ userId: 1, read: 1, sentAt: -1 });
const UserNotification = model("UserNotification", UserNotificationSchema);

// NotificationLog: Stores history of admin broadcasts
const NotificationLogSchema = new Schema(
    {
        title: { type: String, required: true },
        body: { type: String, default: "" },
        segment: { type: String, default: "all" }, // all, students, role:x
        sentBy: { type: Schema.Types.ObjectId, ref: 'User' },
        sentCount: { type: Number, default: 0 },
        data: { type: Schema.Types.Mixed, default: {} },
        sentAt: { type: Date, default: Date.now }
    },
    { timestamps: true }
);
NotificationLogSchema.index({ sentAt: -1 });
const NotificationLog = model('NotificationLog', NotificationLogSchema);

module.exports = {
    UserPushToken,
    UserNotificationPrefs,
    UserNotification,
    NotificationLog
};

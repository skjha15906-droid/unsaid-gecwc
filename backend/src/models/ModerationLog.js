const mongoose = require('mongoose');

const moderationLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'APPROVE_CONFESSION',
        'REJECT_CONFESSION',
        'DELETE_CONFESSION',
        'APPROVE_COMMENT',
        'REJECT_COMMENT',
        'DELETE_COMMENT',
        'RESOLVE_REPORT',
        'DISMISS_REPORT',
      ],
    },
    targetType: {
      type: String,
      required: true,
      enum: ['confession', 'comment', 'report'],
    },
    targetPublicId: {
      type: String,
      required: true,
    },
    note: {
      type: String,
      maxlength: 300,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

moderationLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ModerationLog', moderationLogSchema);

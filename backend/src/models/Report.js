const mongoose = require('mongoose');
const { REPORT_REASONS } = require('../constants/categories');

const reportSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      default: () => require('crypto').randomBytes(6).toString('hex'),
    },
    targetType: {
      type: String,
      required: true,
      enum: ['confession', 'comment'],
    },
    confession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Confession',
      default: null,
    },
    comment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
    reason: {
      type: String,
      required: true,
      enum: REPORT_REASONS,
    },
    details: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    sessionHash: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'resolved', 'dismissed'],
      default: 'open',
      index: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);

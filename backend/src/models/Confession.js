const mongoose = require('mongoose');
const crypto = require('crypto');
const { CATEGORIES } = require('../constants/categories');

const confessionSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      default: () => crypto.randomBytes(6).toString('hex'),
    },
    anonLabel: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      minlength: 10,
      maxlength: 1500,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: CATEGORIES,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    dislikesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    reportsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);

confessionSchema.index({ status: 1, createdAt: -1 });
confessionSchema.index({ status: 1, likesCount: -1, commentsCount: -1 });
confessionSchema.index({ content: 'text' });

module.exports = mongoose.model('Confession', confessionSchema);

const mongoose = require('mongoose');
const crypto = require('crypto');

const commentSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      default: () => crypto.randomBytes(6).toString('hex'),
    },
    confession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Confession',
      required: true,
      index: true,
    },
    anonLabel: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 500,
      trim: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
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
  },
  {
    timestamps: true,
  }
);

commentSchema.index({ confession: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Comment', commentSchema);

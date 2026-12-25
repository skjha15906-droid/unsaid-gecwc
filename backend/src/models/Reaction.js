const mongoose = require('mongoose');

const reactionSchema = new mongoose.Schema(
  {
    confession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Confession',
      required: true,
    },
    sessionHash: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['like', 'dislike'],
    },
  },
  {
    timestamps: true,
  }
);

reactionSchema.index({ confession: 1, sessionHash: 1 }, { unique: true });

module.exports = mongoose.model('Reaction', reactionSchema);

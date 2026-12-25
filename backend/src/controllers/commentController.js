const Confession = require('../models/Confession');
const Comment = require('../models/Comment');
const Report = require('../models/Report');
const { sanitizeText } = require('../utils/sanitize');
const { generateAnonLabel } = require('../utils/anonLabel');

async function getCommentsByConfession(req, res, next) {
  try {
    const confession = await Confession.findOne({
      publicId: req.params.id,
      status: 'approved',
    }).lean();

    if (!confession) {
      return res.status(404).json({ message: 'Confession not found.' });
    }

    const comments = await Comment.find({
      confession: confession._id,
      status: 'approved',
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({
      comments: comments.map((c) => ({
        id: c.publicId,
        anonLabel: c.anonLabel,
        content: c.content,
        createdAt: c.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function createComment(req, res, next) {
  try {
    const confession = await Confession.findOne({
      publicId: req.params.id,
      status: 'approved',
    });

    if (!confession) {
      return res.status(404).json({ message: 'Confession not found.' });
    }

    const cleanContent = sanitizeText(req.validatedBody.content);
    if (cleanContent.length < 2 || cleanContent.length > 500) {
      return res.status(400).json({ message: 'Comment must be between 2 and 500 characters.' });
    }

    await Comment.create({
      confession: confession._id,
      anonLabel: generateAnonLabel('Commenter'),
      content: cleanContent,
      status: 'pending',
    });

    res.status(201).json({
      message: 'Your comment has been submitted and will appear after moderation.',
    });
  } catch (err) {
    next(err);
  }
}

async function reportComment(req, res, next) {
  try {
    const { reason, details } = req.validatedBody;
    const comment = await Comment.findOne({
      publicId: req.params.commentId,
      status: 'approved',
    });

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const alreadyReported = await Report.findOne({
      targetType: 'comment',
      comment: comment._id,
      sessionHash: req.anonSessionHash,
      status: 'open',
    });

    if (alreadyReported) {
      return res.status(409).json({ message: 'You have already reported this comment.' });
    }

    await Report.create({
      targetType: 'comment',
      comment: comment._id,
      reason,
      details: sanitizeText(details || ''),
      sessionHash: req.anonSessionHash,
    });

    comment.reportsCount += 1;
    await comment.save();

    res.status(201).json({ message: 'Comment reported. Our moderation team will review it.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCommentsByConfession,
  createComment,
  reportComment,
};

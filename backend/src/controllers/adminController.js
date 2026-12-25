const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const Admin = require('../models/Admin');
const Confession = require('../models/Confession');
const Comment = require('../models/Comment');
const Report = require('../models/Report');
const Reaction = require('../models/Reaction');
const ModerationLog = require('../models/ModerationLog');
const { sanitizeText } = require('../utils/sanitize');

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

async function login(req, res, next) {
  try {
    const identifier = (req.validatedBody.username || req.validatedBody.email || '')
      .toLowerCase()
      .trim();
    const { password } = req.validatedBody;
    const admin = await Admin.findOne({
      $or: [{ username: identifier }, { email: identifier }],
    }).select('+passwordHash');

    if (!admin) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = jwt.sign(
      { sub: admin._id.toString(), role: admin.role },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    res.cookie(env.cookieName, token, cookieOptions());
    res.json({
      admin: {
        name: admin.name,
        username: admin.username,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
  });
  res.json({ message: 'Logged out successfully.' });
}

function getMe(req, res) {
  res.json({
    admin: {
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
}

async function getDashboard(req, res, next) {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalApproved,
      totalPending,
      totalRejected,
      openReports,
      totalReports,
      pendingComments,
      approvedComments,
      totalReactions,
      categoryStats,
      dailySubmissions,
      recentLogs,
    ] = await Promise.all([
      Confession.countDocuments({ status: 'approved' }),
      Confession.countDocuments({ status: 'pending' }),
      Confession.countDocuments({ status: 'rejected' }),
      Report.countDocuments({ status: 'open' }),
      Report.countDocuments({}),
      Comment.countDocuments({ status: 'pending' }),
      Comment.countDocuments({ status: 'approved' }),
      Reaction.countDocuments({}),
      Confession.aggregate([
        { $match: { status: 'approved' } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            likes: { $sum: '$likesCount' },
            comments: { $sum: '$commentsCount' },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Confession.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            submissions: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      ModerationLog.find({})
        .sort({ createdAt: -1 })
        .limit(12)
        .populate('admin', 'name')
        .lean(),
    ]);

    res.json({
      stats: {
        totalApproved,
        totalPending,
        totalRejected,
        openReports,
        totalReports,
        pendingComments,
        approvedComments,
        totalReactions,
      },
      analytics: {
        categoryStats: categoryStats.map((c) => ({
          category: c._id,
          count: c.count,
          likes: c.likes,
          comments: c.comments,
        })),
        dailySubmissions: dailySubmissions.map((d) => ({
          date: d._id,
          submissions: d.submissions,
        })),
      },
      recentLogs: recentLogs.map((l) => ({
        id: l._id,
        action: l.action,
        targetType: l.targetType,
        targetPublicId: l.targetPublicId,
        note: l.note,
        adminName: l.admin?.name || 'Moderator',
        createdAt: l.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function getPendingConfessions(req, res, next) {
  try {
    const docs = await Confession.find({ status: 'pending' })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    res.json({
      confessions: docs.map((d) => ({
        id: d.publicId,
        anonLabel: d.anonLabel,
        content: d.content,
        category: d.category,
        status: d.status,
        createdAt: d.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function getPublishedConfessions(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? sanitizeText(req.query.search) : '';
    const filter = { status: 'approved' };
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.content = { $regex: escaped, $options: 'i' };
    }

    const docs = await Confession.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({
      confessions: docs.map((d) => ({
        id: d.publicId,
        anonLabel: d.anonLabel,
        content: d.content,
        category: d.category,
        likesCount: d.likesCount,
        dislikesCount: d.dislikesCount,
        commentsCount: d.commentsCount,
        reportsCount: d.reportsCount,
        createdAt: d.createdAt,
        reviewedAt: d.reviewedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function approveConfession(req, res, next) {
  try {
    const confession = await Confession.findOne({ publicId: req.params.id });
    if (!confession) {
      return res.status(404).json({ message: 'Confession not found.' });
    }

    confession.status = 'approved';
    confession.reviewedAt = new Date();
    confession.reviewedBy = req.admin._id;
    confession.rejectionReason = null;
    await confession.save();

    await ModerationLog.create({
      admin: req.admin._id,
      action: 'APPROVE_CONFESSION',
      targetType: 'confession',
      targetPublicId: confession.publicId,
    });

    res.json({ message: 'Confession approved and published.' });
  } catch (err) {
    next(err);
  }
}

async function rejectConfession(req, res, next) {
  try {
    const confession = await Confession.findOne({ publicId: req.params.id });
    if (!confession) {
      return res.status(404).json({ message: 'Confession not found.' });
    }

    const reason = req.body?.reason ? sanitizeText(String(req.body.reason)).slice(0, 300) : '';
    confession.status = 'rejected';
    confession.reviewedAt = new Date();
    confession.reviewedBy = req.admin._id;
    confession.rejectionReason = reason || null;
    await confession.save();

    await ModerationLog.create({
      admin: req.admin._id,
      action: 'REJECT_CONFESSION',
      targetType: 'confession',
      targetPublicId: confession.publicId,
      note: reason,
    });

    res.json({ message: 'Confession rejected.' });
  } catch (err) {
    next(err);
  }
}

async function deleteConfession(req, res, next) {
  try {
    const confession = await Confession.findOne({ publicId: req.params.id });
    if (!confession) {
      return res.status(404).json({ message: 'Confession not found.' });
    }

    await Promise.all([
      Comment.deleteMany({ confession: confession._id }),
      Reaction.deleteMany({ confession: confession._id }),
      Report.deleteMany({ confession: confession._id }),
      confession.deleteOne(),
    ]);

    await ModerationLog.create({
      admin: req.admin._id,
      action: 'DELETE_CONFESSION',
      targetType: 'confession',
      targetPublicId: confession.publicId,
    });

    res.json({ message: 'Confession permanently deleted.' });
  } catch (err) {
    next(err);
  }
}

async function getReports(req, res, next) {
  try {
    const status = ['open', 'resolved', 'dismissed'].includes(req.query.status)
      ? req.query.status
      : 'open';

    const reports = await Report.find({ status })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('confession', 'publicId content category status')
      .populate('comment', 'publicId content status')
      .lean();

    res.json({
      reports: reports.map((r) => ({
        id: r.publicId,
        targetType: r.targetType,
        reason: r.reason,
        details: r.details,
        status: r.status,
        createdAt: r.createdAt,
        target:
          r.targetType === 'confession' && r.confession
            ? {
                id: r.confession.publicId,
                content: r.confession.content,
                category: r.confession.category,
                status: r.confession.status,
              }
            : r.targetType === 'comment' && r.comment
              ? {
                  id: r.comment.publicId,
                  content: r.comment.content,
                  status: r.comment.status,
                }
              : null,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function resolveReport(req, res, next) {
  try {
    const { action } = req.body || {}; // 'dismiss' | 'remove_target'
    const report = await Report.findOne({ publicId: req.params.id });
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    if (action === 'remove_target') {
      if (report.targetType === 'confession' && report.confession) {
        await Confession.findByIdAndUpdate(report.confession, {
          status: 'rejected',
          reviewedAt: new Date(),
          reviewedBy: req.admin._id,
          rejectionReason: `Removed after report: ${report.reason}`,
        });
      } else if (report.targetType === 'comment' && report.comment) {
        const comment = await Comment.findById(report.comment);
        if (comment && comment.status === 'approved') {
          await Confession.findByIdAndUpdate(comment.confession, {
            $inc: { commentsCount: -1 },
          });
        }
        if (comment) {
          comment.status = 'rejected';
          comment.reviewedAt = new Date();
          comment.reviewedBy = req.admin._id;
          await comment.save();
        }
      }
      report.status = 'resolved';
    } else {
      report.status = 'dismissed';
    }

    report.resolvedAt = new Date();
    report.resolvedBy = req.admin._id;
    await report.save();

    await ModerationLog.create({
      admin: req.admin._id,
      action: report.status === 'resolved' ? 'RESOLVE_REPORT' : 'DISMISS_REPORT',
      targetType: 'report',
      targetPublicId: report.publicId,
      note: action === 'remove_target' ? 'Removed reported content' : 'Dismissed report',
    });

    res.json({ message: `Report ${report.status}.` });
  } catch (err) {
    next(err);
  }
}

async function getComments(req, res, next) {
  try {
    const status = ['pending', 'approved', 'rejected'].includes(req.query.status)
      ? req.query.status
      : 'pending';

    const comments = await Comment.find({ status })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('confession', 'publicId content category')
      .lean();

    res.json({
      comments: comments.map((c) => ({
        id: c.publicId,
        anonLabel: c.anonLabel,
        content: c.content,
        status: c.status,
        reportsCount: c.reportsCount,
        createdAt: c.createdAt,
        confession: c.confession
          ? {
              id: c.confession.publicId,
              content: c.confession.content.slice(0, 120),
              category: c.confession.category,
            }
          : null,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function approveComment(req, res, next) {
  try {
    const comment = await Comment.findOne({ publicId: req.params.id });
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const wasApproved = comment.status === 'approved';
    comment.status = 'approved';
    comment.reviewedAt = new Date();
    comment.reviewedBy = req.admin._id;
    await comment.save();

    if (!wasApproved) {
      await Confession.findByIdAndUpdate(comment.confession, {
        $inc: { commentsCount: 1 },
      });
    }

    await ModerationLog.create({
      admin: req.admin._id,
      action: 'APPROVE_COMMENT',
      targetType: 'comment',
      targetPublicId: comment.publicId,
    });

    res.json({ message: 'Comment approved.' });
  } catch (err) {
    next(err);
  }
}

async function rejectComment(req, res, next) {
  try {
    const comment = await Comment.findOne({ publicId: req.params.id });
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const wasApproved = comment.status === 'approved';
    comment.status = 'rejected';
    comment.reviewedAt = new Date();
    comment.reviewedBy = req.admin._id;
    await comment.save();

    if (wasApproved) {
      await Confession.findByIdAndUpdate(comment.confession, {
        $inc: { commentsCount: -1 },
      });
    }

    await ModerationLog.create({
      admin: req.admin._id,
      action: 'REJECT_COMMENT',
      targetType: 'comment',
      targetPublicId: comment.publicId,
    });

    res.json({ message: 'Comment rejected.' });
  } catch (err) {
    next(err);
  }
}

async function deleteComment(req, res, next) {
  try {
    const comment = await Comment.findOne({ publicId: req.params.id });
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    if (comment.status === 'approved') {
      await Confession.findByIdAndUpdate(comment.confession, {
        $inc: { commentsCount: -1 },
      });
    }

    await Report.deleteMany({ comment: comment._id });
    await comment.deleteOne();

    await ModerationLog.create({
      admin: req.admin._id,
      action: 'DELETE_COMMENT',
      targetType: 'comment',
      targetPublicId: comment.publicId,
    });

    res.json({ message: 'Comment deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  logout,
  getMe,
  getDashboard,
  getPendingConfessions,
  getPublishedConfessions,
  approveConfession,
  rejectConfession,
  deleteConfession,
  getReports,
  resolveReport,
  getComments,
  approveComment,
  rejectComment,
  deleteComment,
};

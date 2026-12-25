const Confession = require('../models/Confession');
const Reaction = require('../models/Reaction');
const Report = require('../models/Report');
const { sanitizeText } = require('../utils/sanitize');
const { generateAnonLabel } = require('../utils/anonLabel');
const { createCaptchaChallenge, verifyCaptchaChallenge } = require('../utils/captcha');

function serializePublicConfession(doc, userReaction = null) {
  return {
    id: doc.publicId,
    anonLabel: doc.anonLabel,
    content: doc.content,
    category: doc.category,
    likesCount: doc.likesCount,
    dislikesCount: doc.dislikesCount,
    commentsCount: doc.commentsCount,
    createdAt: doc.createdAt,
    reviewedAt: doc.reviewedAt,
    userReaction,
  };
}

function getCaptcha(req, res) {
  const challenge = createCaptchaChallenge();
  res.json({
    question: challenge.question,
    token: challenge.token,
  });
}

async function createConfession(req, res, next) {
  try {
    const { category, content, agreedToGuidelines, captchaToken, captchaAnswer } = req.validatedBody;

    if (!agreedToGuidelines) {
      return res.status(400).json({ message: 'You must agree to the community guidelines.' });
    }

    if (!verifyCaptchaChallenge(captchaToken, captchaAnswer)) {
      return res.status(400).json({ message: 'Incorrect or expired CAPTCHA answer. Please try again.' });
    }

    const cleanContent = sanitizeText(content);
    if (cleanContent.length < 10 || cleanContent.length > 1500) {
      return res.status(400).json({
        message: 'Confession must be between 10 and 1500 characters after sanitization.',
      });
    }

    await Confession.create({
      anonLabel: generateAnonLabel('Anon'),
      content: cleanContent,
      category,
      status: 'pending',
    });

    return res.status(201).json({
      message: 'Your confession has been submitted successfully. It will appear after admin approval.',
    });
  } catch (err) {
    next(err);
  }
}

async function getConfessions(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? sanitizeText(req.query.search) : '';
    const sort = req.query.sort === 'trending' ? 'trending' : 'latest';

    const filter = { status: 'approved' };
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.content = { $regex: escaped, $options: 'i' };
    }

    const skip = (page - 1) * limit;

    let docs;
    let total;

    if (sort === 'trending') {
      const pipeline = [
        { $match: filter },
        {
          $addFields: {
            engagementScore: {
              $add: [
                { $multiply: ['$likesCount', 2] },
                { $multiply: ['$commentsCount', 3] },
                { $multiply: ['$dislikesCount', -1] },
              ],
            },
          },
        },
        { $sort: { engagementScore: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
      ];
      [docs, total] = await Promise.all([
        Confession.aggregate(pipeline),
        Confession.countDocuments(filter),
      ]);
    } else {
      [docs, total] = await Promise.all([
        Confession.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Confession.countDocuments(filter),
      ]);
    }

    // Look up current anonymous session's reactions for these confessions
    const confessionIds = docs.map((d) => d._id);
    const reactionMap = new Map();
    if (req.anonSessionHash && confessionIds.length > 0) {
      const reactions = await Reaction.find({
        confession: { $in: confessionIds },
        sessionHash: req.anonSessionHash,
      }).lean();
      for (const r of reactions) {
        reactionMap.set(String(r.confession), r.type);
      }
    }

    const confessions = docs.map((doc) =>
      serializePublicConfession(doc, reactionMap.get(String(doc._id)) || null)
    );

    res.json({
      confessions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasMore: skip + docs.length < total,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getConfessionById(req, res, next) {
  try {
    const doc = await Confession.findOne({
      publicId: req.params.id,
      status: 'approved',
    }).lean();

    if (!doc) {
      return res.status(404).json({ message: 'Confession not found.' });
    }

    let userReaction = null;
    if (req.anonSessionHash) {
      const reaction = await Reaction.findOne({
        confession: doc._id,
        sessionHash: req.anonSessionHash,
      }).lean();
      userReaction = reaction ? reaction.type : null;
    }

    res.json({ confession: serializePublicConfession(doc, userReaction) });
  } catch (err) {
    next(err);
  }
}

async function toggleReaction(req, res, next) {
  try {
    const { type } = req.validatedBody;
    const confession = await Confession.findOne({
      publicId: req.params.id,
      status: 'approved',
    });

    if (!confession) {
      return res.status(404).json({ message: 'Confession not found.' });
    }

    const existing = await Reaction.findOne({
      confession: confession._id,
      sessionHash: req.anonSessionHash,
    });

    let userReaction = null;

    if (!existing) {
      await Reaction.create({
        confession: confession._id,
        sessionHash: req.anonSessionHash,
        type,
      });
      if (type === 'like') confession.likesCount += 1;
      else confession.dislikesCount += 1;
      userReaction = type;
    } else if (existing.type === type) {
      await existing.deleteOne();
      if (type === 'like') confession.likesCount = Math.max(0, confession.likesCount - 1);
      else confession.dislikesCount = Math.max(0, confession.dislikesCount - 1);
      userReaction = null;
    } else {
      if (existing.type === 'like') {
        confession.likesCount = Math.max(0, confession.likesCount - 1);
        confession.dislikesCount += 1;
      } else {
        confession.dislikesCount = Math.max(0, confession.dislikesCount - 1);
        confession.likesCount += 1;
      }
      existing.type = type;
      await existing.save();
      userReaction = type;
    }

    await confession.save();

    res.json({
      likesCount: confession.likesCount,
      dislikesCount: confession.dislikesCount,
      userReaction,
    });
  } catch (err) {
    next(err);
  }
}

async function reportConfession(req, res, next) {
  try {
    const { reason, details } = req.validatedBody;
    const confession = await Confession.findOne({
      publicId: req.params.id,
      status: 'approved',
    });

    if (!confession) {
      return res.status(404).json({ message: 'Confession not found.' });
    }

    const alreadyReported = await Report.findOne({
      targetType: 'confession',
      confession: confession._id,
      sessionHash: req.anonSessionHash,
      status: 'open',
    });

    if (alreadyReported) {
      return res.status(409).json({ message: 'You have already reported this confession.' });
    }

    await Report.create({
      targetType: 'confession',
      confession: confession._id,
      reason,
      details: sanitizeText(details || ''),
      sessionHash: req.anonSessionHash,
    });

    confession.reportsCount += 1;
    await confession.save();

    res.status(201).json({ message: 'Report submitted. Our moderation team will review it shortly.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCaptcha,
  createConfession,
  getConfessions,
  getConfessionById,
  toggleReaction,
  reportConfession,
};

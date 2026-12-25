const express = require('express');
const { z } = require('zod');
const { CATEGORIES, REPORT_REASONS } = require('../constants/categories');
const { validateBody } = require('../middleware/validate');
const { ensureAnonSession } = require('../middleware/sessionToken');
const {
  submissionLimiter,
  commentLimiter,
  reactionLimiter,
} = require('../middleware/rateLimiter');
const confessionController = require('../controllers/confessionController');
const commentController = require('../controllers/commentController');

const router = express.Router();

const createConfessionSchema = z.object({
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Please select a valid category.' }) }),
  content: z
    .string({ required_error: 'Confession text is required.' })
    .trim()
    .min(10, 'Confession must be at least 10 characters.')
    .max(1500, 'Confession cannot exceed 1500 characters.'),
  agreedToGuidelines: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the community guidelines.' }),
  }),
  captchaToken: z.string().min(1, 'CAPTCHA token is required.'),
  captchaAnswer: z.string().min(1, 'Please answer the CAPTCHA challenge.'),
});

const reactionSchema = z.object({
  type: z.enum(['like', 'dislike']),
});

const reportSchema = z.object({
  reason: z.enum(REPORT_REASONS, { errorMap: () => ({ message: 'Please select a valid reason.' }) }),
  details: z.string().max(500, 'Details cannot exceed 500 characters.').optional(),
});

const commentSchema = z.object({
  content: z
    .string({ required_error: 'Comment cannot be empty.' })
    .trim()
    .min(2, 'Comment must be at least 2 characters.')
    .max(500, 'Comment cannot exceed 500 characters.'),
});

router.get('/captcha', confessionController.getCaptcha);
router.get('/', ensureAnonSession, confessionController.getConfessions);
router.get('/:id', ensureAnonSession, confessionController.getConfessionById);
router.post('/', submissionLimiter, validateBody(createConfessionSchema), confessionController.createConfession);
router.post('/:id/reactions', ensureAnonSession, reactionLimiter, validateBody(reactionSchema), confessionController.toggleReaction);
router.post('/:id/report', ensureAnonSession, validateBody(reportSchema), confessionController.reportConfession);
router.get('/:id/comments', commentController.getCommentsByConfession);
router.post('/:id/comments', commentLimiter, validateBody(commentSchema), commentController.createComment);
router.post('/:id/comments/:commentId/report', ensureAnonSession, validateBody(reportSchema), commentController.reportComment);

module.exports = router;

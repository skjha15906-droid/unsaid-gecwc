const express = require('express');
const { z } = require('zod');
const { requireAdmin } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { adminLoginLimiter } = require('../middleware/rateLimiter');
const adminController = require('../controllers/adminController');

const router = express.Router();

const loginSchema = z
  .object({
    username: z.string().trim().min(3).optional(),
    email: z.string().trim().min(3).optional(),
    password: z.string().min(6, 'Password is required.'),
  })
  .refine((d) => Boolean(d.username || d.email), {
    message: 'Username is required.',
  });

router.post('/login', adminLoginLimiter, validateBody(loginSchema), adminController.login);
router.post('/logout', adminController.logout);

// Protected Admin Routes
router.use(requireAdmin);
router.get('/me', adminController.getMe);
router.get('/dashboard', adminController.getDashboard);
router.get('/pending', adminController.getPendingConfessions);
router.get('/published', adminController.getPublishedConfessions);
router.patch('/confessions/:id/approve', adminController.approveConfession);
router.patch('/confessions/:id/reject', adminController.rejectConfession);
router.delete('/confessions/:id', adminController.deleteConfession);
router.get('/reports', adminController.getReports);
router.patch('/reports/:id/resolve', adminController.resolveReport);
router.get('/comments', adminController.getComments);
router.patch('/comments/:id/approve', adminController.approveComment);
router.patch('/comments/:id/reject', adminController.rejectComment);
router.delete('/comments/:id', adminController.deleteComment);

module.exports = router;

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { asyncHandler } from '../../lib/async-handler';
import { requireAdmin, requireAuth } from '../../middlewares/auth';
import {
  getAdminBadges,
  getPublicBadges,
  markAnnouncementsRead,
  markOrdersSeen,
} from './service';

const visitorTokenSchema = z.string().trim().min(8).max(191);

const publicSummarySchema = z
  .object({
    visitorToken: visitorTokenSchema,
    chatToken: z.string().max(4096).optional(),
    orderTokens: z.array(z.string().max(4096)).max(30).optional(),
  })
  .strict();

const announcementsReadSchema = z
  .object({
    visitorToken: visitorTokenSchema,
    announcementIds: z.array(z.string().max(191)).max(100).optional(),
  })
  .strict();

const ordersSeenSchema = z
  .object({
    orderTokens: z.array(z.string().max(4096)).max(100),
  })
  .strict();

const activityLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 180,
  standardHeaders: true,
  legacyHeaders: false,
});

export const activityRouter = Router();

activityRouter.post(
  '/public',
  activityLimiter,
  asyncHandler(async (req, res) => {
    const input = publicSummarySchema.parse(req.body);
    res.set('Cache-Control', 'no-store');
    res.json({ data: await getPublicBadges(input) });
  }),
);

activityRouter.post(
  '/announcements/read',
  activityLimiter,
  asyncHandler(async (req, res) => {
    const input = announcementsReadSchema.parse(req.body);
    res.json({
      data: await markAnnouncementsRead(input.visitorToken, input.announcementIds),
    });
  }),
);

activityRouter.post(
  '/orders/seen',
  activityLimiter,
  asyncHandler(async (req, res) => {
    const input = ordersSeenSchema.parse(req.body);
    res.json({ data: await markOrdersSeen(input.orderTokens) });
  }),
);

export const adminActivityRouter = Router();
adminActivityRouter.use(requireAuth, requireAdmin);

adminActivityRouter.get(
  '/summary',
  asyncHandler(async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ data: await getAdminBadges() });
  }),
);

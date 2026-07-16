import { Router } from 'express';
import { componentRegistry } from '@repo/shared';
import { asyncHandler } from '../../middleware';

const router = Router();

router.get(
  '/registry',
  asyncHandler(async (_req, res) => {
    res.json({ components: componentRegistry });
  })
);

export default router;

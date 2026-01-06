import express from 'express';

const router = express.Router();

// Placeholder routes - будут реализованы позже
router.post('/create', async (req, res) => {
  res.json({ message: 'Draft creation endpoint - to be implemented' });
});

router.put('/:id/edit', async (req, res) => {
  res.json({ message: 'Draft edit endpoint - to be implemented' });
});

export { router as draftRoutes };

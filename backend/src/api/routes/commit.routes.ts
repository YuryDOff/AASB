import express from 'express';

const router = express.Router();

// Placeholder routes - будут реализованы позже
router.post('/:id', async (req, res) => {
  res.json({ message: 'Commit endpoint - to be implemented' });
});

export { router as commitRoutes };

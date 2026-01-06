import express from 'express';

const router = express.Router();

// Placeholder routes - будут реализованы позже
router.post('/generate', async (req, res) => {
  res.json({ message: 'Image generation endpoint - to be implemented' });
});

export { router as imageRoutes };

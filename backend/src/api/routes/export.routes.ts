import express from 'express';

const router = express.Router();

// Placeholder routes - будут реализованы позже
router.post('/docx', async (req, res) => {
  res.json({ message: 'DOCX export endpoint - to be implemented' });
});

export { router as exportRoutes };

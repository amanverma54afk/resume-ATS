import express from 'express';
import Analysis from '../models/Analysis.js';
import { requireAuth } from '../middleware/auth.js';
import { cloudinary, cloudinaryConfigured } from '../config/cloudinary.js';
import { reconcileKeywords, keywordEvidence } from '../services/keywords.js';
import { checkReadiness } from '../services/readiness.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const analyses = await Analysis.find({ user: req.auth.sub }).sort({ createdAt: -1 }).limit(20).select('-result');
    res.json({ analyses });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.auth.sub }).select('+resumeText');
    if (!analysis) return res.status(404).json({ error: 'Analysis not found.' });
    const output = analysis.toObject();
    if (output.result?.keywords) {
      output.result.keywords = reconcileKeywords(output.resumeText || '', output.jobDescription || '', output.result.keywords);
      output.result.keywordEvidence = keywordEvidence(output.resumeText || '', output.result.keywords.matched);
      output.result.formatCheck = checkReadiness(output.resumeText || '');
      output.result.hasTargetRole = Boolean((output.jobDescription || '').trim());
    }
    res.json({ analysis: output });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.auth.sub });
    if (!analysis) return res.status(404).json({ error: 'Analysis not found.' });
    if (analysis.resumeAsset?.publicId) {
      if (!cloudinaryConfigured) return res.status(503).json({ error: 'File storage is unavailable; deletion was not completed.' });
      const result = await cloudinary.uploader.destroy(analysis.resumeAsset.publicId, { resource_type: 'raw', type: 'private' });
      if (!['ok', 'not found'].includes(result.result)) throw new Error('Could not delete stored resume file.');
    }
    await analysis.deleteOne();
    res.json({ deleted: true });
  } catch (error) { next(error); }
});

export default router;

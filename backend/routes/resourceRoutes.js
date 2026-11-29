import express from 'express';
import { downloadResourceGuide } from '../controllers/resourceController.js';

const router = express.Router();

router.get('/download/:guideId', downloadResourceGuide);

export default router;

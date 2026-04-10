
// routes/sessions.js
import { Router } from 'express';
import { SessionModel } from '../models/sessionModel.js';

const router = Router();

router.post('/', async (req, res) => {
  const { courseId, startDateTime, endDateTime } = req.body;

  if (!courseId || !startDateTime || !endDateTime) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (Number.isNaN(Date.parse(startDateTime)) || Number.isNaN(Date.parse(endDateTime))) {
    return res.status(400).json({ error: "Invalid date" });
  }

  const session = await SessionModel.create({ ...req.body, bookedCount: 0 });
  res.status(201).json({ session });
});

router.get('/by-course/:courseId', async (req, res) => {
  const sessions = await SessionModel.listByCourse(req.params.courseId);
  res.json({ sessions });
});

export default router;


import { Router } from 'express';
import universityRoutes from './university.routes';
import employerRoutes from './employer.routes';
import studentRoutes from './student.routes';

const router = Router();

router.use('/university', universityRoutes);
router.use('/employer', employerRoutes);
router.use('/student', studentRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;

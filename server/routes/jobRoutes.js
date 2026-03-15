import express from 'express'
import { getJobs, getJobById } from '../controller/jobController.js';
import { applyForJob } from '../controller/userController.js';
const router = express.Router()


router.get('/', getJobs);
router.get('/jobs', getJobs);

router.get('/job/:id', getJobById);
router.post('/apply', applyForJob);








export default router

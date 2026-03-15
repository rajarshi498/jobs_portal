import express from 'express';
import { getUserData } from '../controller/userController.js';
import { applyForJob } from '../controller/userController.js';
import { getUserJobApplications } from '../controller/userController.js';
import { updateUserResume, getResumeInfo, serveResume } from '../controller/userController.js';
import upload from '../config/multer.js';
const router = express.Router();

router.get('/user',getUserData);
router.post('/apply',applyForJob);
router.get('/applications',getUserJobApplications);
router.post('/update-resume',upload.single('resume'),updateUserResume);
router.get('/resume-info', getResumeInfo);
router.get('/resume', serveResume);

export default router;
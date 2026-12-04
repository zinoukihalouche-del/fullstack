import express from 'express';
import { createTask, getTasksByProject } from '../controllers/taskController.js';

const router = express.Router();

router.route('/')
    .post(createTask);

router.route('/:projectId')
    .get(getTasksByProject);

export default router;

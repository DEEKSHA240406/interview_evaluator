import express from 'express';
import { createUser, getUser, getUserByName } from '../controllers/userController';

const router = express.Router();

// POST /api/users - Create a new user
router.post('/', createUser);

// GET /api/users/:id - Get user by ID
router.get('/:id', getUser);

// GET /api/users/name/:name - Get user by name
router.get('/name/:name', getUserByName);

export default router;
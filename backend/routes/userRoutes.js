import express from 'express';
import { login, updateProfile, changePassword, register, getUsers, updateUser, deleteUser, adminResetPassword } from '../controllers/userController.js';
import protect from '../middleware/authMiddleware.js';


const router = express.Router();

router.post('/login', login);                    // Public
router.post('/register', protect, register);     // Private
router.get('/', protect, getUsers);              // Private
router.put('/profile', protect, updateProfile);  // Private
router.put('/password', protect, changePassword);// Private
router.put('/:id/reset-password', protect, adminResetPassword); // Private (Admin)
router.put('/:id', protect, updateUser);         // Private
router.delete('/:id', protect, deleteUser);

export default router;
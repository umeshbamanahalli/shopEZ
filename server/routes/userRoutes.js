import express from 'express';
import { registerUser, loginUser, fetchUsers ,fetchUserDetails} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected route
router.get('/fetch-users', protect, fetchUsers);
router.get('/fetch-users/:id', protect, fetchUserDetails);
export default router;

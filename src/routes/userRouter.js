import express from 'express';
import userController from '../controllers/userController.js';
import { verifyToken } from '../middleware/auth.js';
import multer from "multer";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // simpan file di memory

// Upload/update avatar, nama field file fleksibel
router.put("/:id/avatar", verifyToken, upload.any(), userController.updateAvatar);

// Register user (boleh upload avatar dengan field apa saja)
router.post('/register', upload.any(), userController.register);

// Login user
router.post('/login', userController.login);

// Ambil semua user (hanya untuk user yang sudah login)
router.get('/', verifyToken, userController.getAllUsers);

// Upload avatar alternatif (nama field fleksibel)
router.post('/avatar', verifyToken, upload.any(), userController.uploadAvatar);

export default router;

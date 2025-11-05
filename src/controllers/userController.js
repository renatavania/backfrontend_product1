import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import createError from "http-errors";
import { findEmail, create } from "../models/users.js";
import commonHelper from "../helper/common.js";
import cloudinary from "../middleware/cloudinary.js";
import pool from "../config/db.js";
import streamifier from "streamifier";
import { generateToken } from "../middleware/auth.js";

// Helper upload ke Cloudinary aman
const uploadToCloudinary = (fileBuffer, folder = "avatars") => {
  return new Promise((resolve, reject) => {
    if (!fileBuffer) return reject(new Error("File buffer is undefined"));

    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
};

const userController = {
  register: async (req, res, next) => {
    try {
      const { username, email, password, role } = req.body;
      if (!username || !email || !password) {
        return commonHelper.response(res, null, 400, "Missing required fields");
      }

      const { rowCount } = await findEmail(email);
      if (rowCount) return next(createError(403, "Email is already used"));

      let avatar_url = null;
      if (req.file?.buffer) {
        const result = await uploadToCloudinary(req.file.buffer, "avatars");
        avatar_url = result.secure_url;
      }

      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(password, salt);

      const data = {
        id: uuidv4(),
        username,
        email,
        password: passwordHash,
        role: role || "user",
        avatar_url,
      };

      const result = await create(data);
      commonHelper.response(res, result.rows, 201, "User registered successfully");
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({ status: "error", message: "Failed to register user", error: error.message });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const { rows } = await findEmail(email);
      const user = rows[0];

      if (!user) return commonHelper.response(res, null, 403, "Email is invalid");

      const isValidPassword = bcrypt.compareSync(password, user.password);
      if (!isValidPassword) return commonHelper.response(res, null, 403, "Password is invalid");

      delete user.password;
      const token = generateToken(user);

      res.status(200).json({
        status: "success",
        statusCode: 200,
        message: "Login successful",
        data: user,
        token,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ status: "error", message: "Failed to login", error: error.message });
    }
  },

  uploadAvatar: async (req, res) => {
    try {
      if (!req.file?.buffer) return res.status(400).json({ message: "No file uploaded" });

      const uploadResult = await uploadToCloudinary(req.file.buffer, "avatars");
      const { id } = req.user;

      await pool.query("UPDATE users SET avatar_url = $1 WHERE id = $2", [uploadResult.secure_url, id]);

      res.json({ message: "Avatar uploaded", url: uploadResult.secure_url });
    } catch (err) {
      console.error("Upload avatar error:", err);
      res.status(500).json({ message: "Upload failed", error: err.message });
    }
  },

  updateAvatar: async (req, res) => {
    try {
      const { id } = req.params;
      if (!req.file?.buffer) return res.status(400).json({ status: "error", message: "No file uploaded" });

      const result = await uploadToCloudinary(req.file.buffer, "avatars");
      const avatar_url = result.secure_url;

      const updateQuery = "UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING *";
      const updatedUser = await pool.query(updateQuery, [avatar_url, id]);

      res.status(200).json({ status: "success", message: "Avatar updated successfully", data: updatedUser.rows[0] });
    } catch (error) {
      console.error("Update avatar error:", error);
      res.status(500).json({ status: "error", message: "Failed to update avatar", error: error.message });
    }
  },

  getAllUsers: async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT id, username, email, role, avatar_url, created_at FROM users ORDER BY created_at DESC"
      );
      res.status(200).json({ status: "success", message: "List of users", data: result.rows });
    } catch (error) {
      console.error("Get all users error:", error);
      res.status(500).json({ status: "error", message: "Failed to fetch users", error: error.message });
    }
  },
};

export default userController;

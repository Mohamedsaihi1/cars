import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { uploadImage } from "../controller/uploadController.js";
import { requireAuth } from "../middleware/auth.js";

const storage = multer.diskStorage({
  destination: "uploads",
  filename: (request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (request, file, callback) => {
    if (file.mimetype.startsWith("image/")) return callback(null, true);
    callback(new Error("Only image files are allowed"));
  },
});

const router = Router();

router.post("/", requireAuth, (request, response, next) => {
  upload.single("image")(request, response, (error) => {
    if (error) return response.status(400).json({ message: error.message });
    next();
  });
}, uploadImage);

export default router;

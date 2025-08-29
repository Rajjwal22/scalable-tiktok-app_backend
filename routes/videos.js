import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { exec } from "child_process";
import ffmpegPath from "ffmpeg-static";


import auth from "../middleware/authMiddleware.js";
import Video from "../models/Video.js";

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure folders
const uploadDir = path.join(__dirname, "..", "uploads");
const thumbDir = path.join(uploadDir, "thumbnails");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(thumbDir)) fs.mkdirSync(thumbDir);

// Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Upload video (creator only)
router.post("/videos", auth, upload.single("video"), async (req, res) => {
  try {
    if (req.user.role !== "creator") {
      return res.status(403).json({ message: "Only creators can upload" });
    }
    if (!req.file) return res.status(400).json({ message: "No video file uploaded" });

    const { title, publisher, producer, genre, ageRating } = req.body;

    const videoUrl = `/uploads/${req.file.filename}`;
    const thumbFullPath = path.join(thumbDir, `${req.file.filename}.jpg`);
    const thumbnailUrl = `/uploads/thumbnails/${req.file.filename}.jpg`;

    // Generate thumbnail with ffmpeg (1 second into video)    
    exec(
      `"${ffmpegPath}" -y -i "${req.file.path}" -ss 00:00:01.000 -vframes 1 "${thumbFullPath}"`,
      async (err) => {
        if (err) console.error("Thumbnail generation failed:", err?.message);

        const video = new Video({
          title,
          publisher,
          producer,
          genre,
          ageRating,
          videoUrl,
          thumbnailUrl,
          uploadedBy: req.user.id
        });

        await video.save();
        res.json(video);
      }
    );
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: "Server error during upload" });
  }
});

// Get all videos
router.get("/videos", async (req, res) => {
  try {
    const videos = await Video.find().sort({ createdAt: -1 });
    res.json(videos);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;

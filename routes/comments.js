import { Router } from "express";
import Comment from "../models/Comment.js";
import auth from "../middleware/authMiddleware.js";

const router = Router();

// Get comments for a video
router.get("/comments/:videoId", async (req, res) => {
  try {
    const comments = await Comment.find({ videoId: req.params.videoId }).sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Post a comment
router.post("/comments/:videoId", auth, async (req, res) => {
  try {
    const comment = new Comment({
      videoId: req.params.videoId,
      userId: req.user.id,
      text: req.body.text
    });
    await comment.save();
    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: "Server error posting comment" });
  }
});

export default router;

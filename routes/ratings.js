import { Router } from "express";
import Rating from "../models/Rating.js";
import auth from "../middleware/authMiddleware.js";

const router = Router();

// Get ratings for a video
router.get("/ratings/:videoId", async (req, res) => {
  try {
    const ratings = await Rating.find({ videoId: req.params.videoId });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Post a rating
router.post("/ratings/:videoId", auth, async (req, res) => {
  try {
    const { stars } = req.body;

    // Upsert: one rating per user per video
    const rating = await Rating.findOneAndUpdate(
      { videoId: req.params.videoId, userId: req.user.id },
      { stars },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(rating);
  } catch (err) {
    res.status(500).json({ message: "Server error posting rating" });
  }
});

export default router;

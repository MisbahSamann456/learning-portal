import express from "express";
import Progress from "../models/Progress.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Upsert watch progress — called periodically by the player
router.post("/", requireAuth, async (req, res) => {
  try {
    const { videoId, lastPosition, percentWatched } = req.body;
    const completed = percentWatched >= 95;

    const progress = await Progress.findOneAndUpdate(
      { user: req.userId, video: videoId },
      { lastPosition, percentWatched, completed },
      { upsert: true, new: true }
    );
    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: "Could not save progress", error: err.message });
  }
});

router.get("/:videoId", requireAuth, async (req, res) => {
  const progress = await Progress.findOne({ user: req.userId, video: req.params.videoId });
  res.json(progress || { lastPosition: 0, percentWatched: 0, completed: false });
});

export default router;

import express from "express";
import Video from "../models/Video.js";
import Progress from "../models/Progress.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Public list (still gated behind requireAuth in app-level usage if desired)
router.get("/", requireAuth, async (req, res) => {
  const videos = await Video.find().sort({ createdAt: -1 });
  res.json(videos);
});

router.get("/:id", requireAuth, async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) return res.status(404).json({ message: "Video not found" });
  res.json(video);
});
// Create a video — turns the portal into a real content library instead of fixed seed data
router.post("/", requireAuth, async (req, res) => {
  try {
    const { title, description, url, thumbnail, durationSeconds, category } = req.body;
    if (!title || !url) {
      return res.status(400).json({ message: "title and url are required" });
    }
    const video = await Video.create({
      title,
      description: description || "",
      url,
      thumbnail: thumbnail || "",
      durationSeconds: durationSeconds || 0,
      category: category || "General",
    });
    res.status(201).json(video);
  } catch (err) {
    res.status(500).json({ message: "Could not create video", error: err.message });
  }
});

// "Continue watching" — videos the user has started but not finished
router.get("/history/continue-watching", requireAuth, async (req, res) => {
  const entries = await Progress.find({
    user: req.userId,
    completed: false,
    lastPosition: { $gt: 0 },
  })
    .sort({ updatedAt: -1 })
    .populate("video");
  res.json(entries.filter((e) => e.video));
});

router.post("/seed", async (req, res) => {
  // convenience endpoint to seed sample videos in dev
  const count = await Video.countDocuments();
  if (count > 0) return res.json({ message: "Already seeded" });

  const sample = [
    {
      title: "Intro to Data Structures",
      description: "Arrays, linked lists, and why Big-O matters.",
      url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      thumbnail: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=600",
      durationSeconds: 596,
      category: "DSA",
    },
    {
      title: "REST APIs with Express",
      description: "Build and secure REST APIs using Node and Express.",
      url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600",
      durationSeconds: 596,
      category: "Backend",
    },
    {
      title: "Neural Networks Explained",
      description: "Perceptrons, backpropagation, and gradient descent.",
      url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      thumbnail: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600",
      durationSeconds: 596,
      category: "AI/ML",
    },
  ];
  await Video.insertMany(sample);
  res.json({ message: "Seeded", count: sample.length });
});

export default router;

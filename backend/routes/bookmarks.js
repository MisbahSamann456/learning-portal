import express from "express";
import Bookmark from "../models/Bookmark.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Get all bookmarks for a video (current user only)
router.get("/video/:videoId", requireAuth, async (req, res) => {
  const bookmarks = await Bookmark.find({
    user: req.userId,
    video: req.params.videoId,
  }).sort({ timestamp: 1 });
  res.json(bookmarks);
});

// Create a bookmark
router.post("/", requireAuth, async (req, res) => {
  try {
    const { videoId, name, timestamp } = req.body;
    if (videoId === undefined || timestamp === undefined) {
      return res.status(400).json({ message: "videoId and timestamp are required" });
    }
    const bookmark = await Bookmark.create({
      user: req.userId,
      video: videoId,
      name: name || "",
      timestamp: Math.max(0, Math.floor(timestamp)),
    });
    res.status(201).json(bookmark);
  } catch (err) {
    res.status(500).json({ message: "Could not create bookmark", error: err.message });
  }
});

// Edit a bookmark (rename or move timestamp)
router.put("/:id", requireAuth, async (req, res) => {
  const bookmark = await Bookmark.findOne({ _id: req.params.id, user: req.userId });
  if (!bookmark) return res.status(404).json({ message: "Bookmark not found" });

  const { name, timestamp } = req.body;
  if (name !== undefined) bookmark.name = name;
  if (timestamp !== undefined) bookmark.timestamp = Math.max(0, Math.floor(timestamp));
  await bookmark.save();
  res.json(bookmark);
});

// Delete a bookmark
router.delete("/:id", requireAuth, async (req, res) => {
  const result = await Bookmark.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!result) return res.status(404).json({ message: "Bookmark not found" });
  res.json({ message: "Deleted" });
});

export default router;

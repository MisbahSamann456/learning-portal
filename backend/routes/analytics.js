import express from "express";
import mongoose from "mongoose";
import Bookmark from "../models/Bookmark.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const BUCKET_SIZE = 15; // seconds — bookmarks within the same 15s window count as "the same moment"

/*
  Crowd-sourced "hot moments": groups every student's bookmarks on a video
  into time buckets and counts how many separate students bookmarked each
  bucket. This surfaces the parts of a lecture students actually flagged as
  important — independent of any one person's bookmarks — using a MongoDB
  aggregation pipeline rather than pulling everything into app code.
*/
router.get("/hot-moments/:videoId", requireAuth, async (req, res) => {
  try {
    const videoId = new mongoose.Types.ObjectId(req.params.videoId);

    const buckets = await Bookmark.aggregate([
      { $match: { video: videoId } },
      {
        $addFields: {
          bucketStart: {
            $multiply: [{ $floor: { $divide: ["$timestamp", BUCKET_SIZE] } }, BUCKET_SIZE],
          },
        },
      },
      {
        $group: {
          _id: "$bucketStart",
          count: { $sum: 1 },
          uniqueStudents: { $addToSet: "$user" },
        },
      },
      {
        $project: {
          _id: 0,
          bucketStart: "$_id",
          count: 1,
          studentCount: { $size: "$uniqueStudents" },
        },
      },
      { $sort: { bucketStart: 1 } },
    ]);

    res.json({ bucketSize: BUCKET_SIZE, buckets });
  } catch (err) {
    res.status(500).json({ message: "Could not compute hot moments", error: err.message });
  }
});

export default router;
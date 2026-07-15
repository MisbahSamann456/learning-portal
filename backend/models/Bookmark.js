import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    video: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true, index: true },
    name: { type: String, default: "" }, // optional label
    timestamp: { type: Number, required: true }, // seconds into the video
  },
  { timestamps: true }
);

bookmarkSchema.index({ user: 1, video: 1 });

export default mongoose.model("Bookmark", bookmarkSchema);

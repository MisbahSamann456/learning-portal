import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    url: { type: String, required: true }, // mp4 url or embeddable source
    thumbnail: { type: String, default: "" },
    durationSeconds: { type: Number, default: 0 },
    category: { type: String, default: "General" },
  },
  { timestamps: true }
);

export default mongoose.model("Video", videoSchema);

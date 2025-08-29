import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: String,
    publisher: String,
    producer: String,
    genre: String,
    ageRating: String,
    videoUrl: String,
    thumbnailUrl: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

export default mongoose.model("Video", videoSchema);

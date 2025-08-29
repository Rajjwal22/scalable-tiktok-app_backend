import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
  {
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: "Video" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    stars: { type: Number, min: 1, max: 5 }
  },
  { timestamps: true }
);

export default mongoose.model("Rating", ratingSchema);

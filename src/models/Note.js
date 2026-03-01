
import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application", required: true, index: true },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const Note = mongoose.model("Note", noteSchema);
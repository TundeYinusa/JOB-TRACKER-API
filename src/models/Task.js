
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application", required: true, index: true },
    title: { type: String, required: true, trim: true },
    dueAt: { type: Date, required: true, index: true },
    done: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Task = mongoose.model("Task", taskSchema);
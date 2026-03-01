
import mongoose from "mongoose";

const STATUS = ["saved", "applied", "screening", "interview", "offer", "rejected", "withdrawn"];

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    roleTitle: { type: String, required: true, trim: true },
    status: { type: String, enum: STATUS, default: "saved", index: true },

    source: { type: String, trim: true },          // LinkedIn, referral, etc.
    jobUrl: { type: String, trim: true },
    salaryRange: { type: String, trim: true },

    appliedAt: { type: Date },
    nextFollowUpAt: { type: Date, index: true },

    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

applicationSchema.index({ userId: 1, roleTitle: "text" });

export const Application = mongoose.model("Application", applicationSchema);
export const ApplicationStatus = STATUS;
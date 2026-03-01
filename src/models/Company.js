
import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    website: { type: String, trim: true },
    location: { type: String, trim: true },
    industry: { type: String, trim: true },
  },
  { timestamps: true }
);

companySchema.index({ userId: 1, name: 1 }, { unique: true });

export const Company = mongoose.model("Company", companySchema);
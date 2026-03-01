
import { z } from "zod";
import mongoose from "mongoose";
import { Note } from "../models/Note.js";
import { Application } from "../models/Application.js";
import { ApiError } from "../utils/apiError.js";

export const createSchema = {
  body: z.object({
    applicationId: z.string(),
    content: z.string().min(1).max(5000),
  }),
};

export async function create(req, res, next) {
  try {
    const userId = req.user.id;
    const { applicationId, content } = req.validated.body;

    const app = await Application.findOne({ _id: applicationId, userId });
    if (!app) throw new ApiError(404, "Application not found");

    const note = await Note.create({ userId, applicationId, content });
    res.status(201).json(note);
  } catch (e) {
    next(e);
  }
}

export const listSchema = {
  query: z.object({
    applicationId: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(), // e.g. "-createdAt"
  }),
};

export async function list(req, res, next) {
  try {
    const userId = req.user.id;
    const q = req.validated.query;

    const page = Math.max(parseInt(q.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(q.limit || "10", 10), 1), 50);
    const skip = (page - 1) * limit;
    const sort = q.sort || "-createdAt";

    const filter = { userId };
    if (q.applicationId) {
      // Ensure they own the application before listing notes for it
      const app = await Application.findOne({ _id: q.applicationId, userId });
      if (!app) throw new ApiError(404, "Application not found");
      filter.applicationId = new mongoose.Types.ObjectId(q.applicationId);
    }

    const [items, total] = await Promise.all([
      Note.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Note.countDocuments(filter),
    ]);

    res.json({ page, limit, total, items });
  } catch (e) {
    next(e);
  }
}

export const updateSchema = {
  body: z.object({
    content: z.string().min(1).max(5000),
  }),
};

export async function update(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const updated = await Note.findOneAndUpdate(
      { _id: id, userId },
      { content: req.validated.body.content },
      { new: true }
    );

    if (!updated) throw new ApiError(404, "Note not found");
    res.json(updated);
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const deleted = await Note.findOneAndDelete({ _id: id, userId });
    if (!deleted) throw new ApiError(404, "Note not found");

    res.status(204).send();
  } catch (e) {
    next(e);
  }
}
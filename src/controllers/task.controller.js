
import { z } from "zod";
import mongoose from "mongoose";
import { Task } from "../models/Task.js";
import { Application } from "../models/Application.js";
import { ApiError } from "../utils/apiError.js";

export const createSchema = {
  body: z.object({
    applicationId: z.string(),
    title: z.string().min(1).max(200),
    dueAt: z.string().datetime(), // ISO datetime string
  }),
};

export async function create(req, res, next) {
  try {
    const userId = req.user.id;
    const { applicationId, title, dueAt } = req.validated.body;

    const app = await Application.findOne({ _id: applicationId, userId });
    if (!app) throw new ApiError(404, "Application not found");

    const task = await Task.create({
      userId,
      applicationId,
      title,
      dueAt: new Date(dueAt),
    });

    res.status(201).json(task);
  } catch (e) {
    next(e);
  }
}

export const listSchema = {
  query: z.object({
    applicationId: z.string().optional(),
    done: z.enum(["true", "false"]).optional(),
    dueFrom: z.string().datetime().optional(),
    dueTo: z.string().datetime().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(), // "-dueAt" etc
  }),
};

export async function list(req, res, next) {
  try {
    const userId = req.user.id;
    const q = req.validated.query;

    const page = Math.max(parseInt(q.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(q.limit || "10", 10), 1), 50);
    const skip = (page - 1) * limit;
    const sort = q.sort || "dueAt";

    const filter = { userId };

    if (q.applicationId) {
      const app = await Application.findOne({ _id: q.applicationId, userId });
      if (!app) throw new ApiError(404, "Application not found");
      filter.applicationId = new mongoose.Types.ObjectId(q.applicationId);
    }

    if (q.done) filter.done = q.done === "true";

    if (q.dueFrom || q.dueTo) {
      filter.dueAt = {};
      if (q.dueFrom) filter.dueAt.$gte = new Date(q.dueFrom);
      if (q.dueTo) filter.dueAt.$lte = new Date(q.dueTo);
    }

    const [items, total] = await Promise.all([
      Task.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Task.countDocuments(filter),
    ]);

    res.json({ page, limit, total, items });
  } catch (e) {
    next(e);
  }
}

export const updateSchema = {
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    dueAt: z.string().datetime().optional(),
    done: z.boolean().optional(),
  }),
};

export async function update(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const data = req.validated.body;

    const patch = { ...data };
    if (data.dueAt) patch.dueAt = new Date(data.dueAt);

    const updated = await Task.findOneAndUpdate({ _id: id, userId }, patch, { new: true });
    if (!updated) throw new ApiError(404, "Task not found");

    res.json(updated);
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const deleted = await Task.findOneAndDelete({ _id: id, userId });
    if (!deleted) throw new ApiError(404, "Task not found");

    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

// Handy endpoint: upcoming tasks
export const upcomingSchema = {
  query: z.object({
    days: z.string().optional(), // default 7
  }),
};

export async function upcoming(req, res, next) {
  try {
    const userId = req.user.id;
    const days = Math.min(Math.max(parseInt(req.validated.query.days || "7", 10), 1), 30);

    const now = new Date();
    const end = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const items = await Task.find({
      userId,
      done: false,
      dueAt: { $gte: now, $lte: end },
    })
      .sort("dueAt")
      .lean();

    res.json({ days, items });
  } catch (e) {
    next(e);
  }
}
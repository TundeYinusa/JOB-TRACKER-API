
import { z } from "zod";
import { Application, ApplicationStatus } from "../models/Application.js";
import { Company } from "../models/Company.js";
import { ApiError } from "../utils/apiError.js";
import { buildAppQuery } from "../utils/queryFeatures.js";

export const createSchema = {
  body: z.object({
    companyId: z.string(),
    roleTitle: z.string().min(2),
    status: z.enum(ApplicationStatus).optional(),
    source: z.string().optional(),
    jobUrl: z.string().url().optional(),
    salaryRange: z.string().optional(),
    appliedAt: z.string().datetime().optional(),
    nextFollowUpAt: z.string().datetime().optional(),
    tags: z.array(z.string()).optional(),
  }),
};

export async function create(req, res, next) {
  try {
    const userId = req.user.id;
    const data = req.validated.body;

    const company = await Company.findOne({ _id: data.companyId, userId });
    if (!company) throw new ApiError(404, "Company not found");

    const app = await Application.create({
      userId,
      ...data,
      appliedAt: data.appliedAt ? new Date(data.appliedAt) : undefined,
      nextFollowUpAt: data.nextFollowUpAt ? new Date(data.nextFollowUpAt) : undefined,
    });

    res.status(201).json(app);
  } catch (e) { next(e); }
}

export async function list(req, res, next) {
  try {
    const userId = req.user.id;
    const { filter, page, limit, skip, sort, search } = buildAppQuery(req.query);

    const finalFilter = { userId, ...filter };
    let query = Application.find(finalFilter).populate("companyId", "name website location");

    if (search) query = query.find({ $text: { $search: search } });

    const [items, total] = await Promise.all([
      query.sort(sort).skip(skip).limit(limit).lean(),
      Application.countDocuments(search ? { ...finalFilter, $text: { $search: search } } : finalFilter),
    ]);

    res.json({ page, limit, total, items });
  } catch (e) { next(e); }
}

export async function getOne(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const app = await Application.findOne({ _id: id, userId }).populate("companyId", "name website location");
    if (!app) throw new ApiError(404, "Application not found");

    res.json(app);
  } catch (e) { next(e); }
}

export const updateSchema = {
  body: z.object({
    roleTitle: z.string().min(2).optional(),
    status: z.enum(ApplicationStatus).optional(),
    source: z.string().optional(),
    jobUrl: z.string().url().optional(),
    salaryRange: z.string().optional(),
    appliedAt: z.string().datetime().optional(),
    nextFollowUpAt: z.string().datetime().optional(),
    tags: z.array(z.string()).optional(),
  }),
};

export async function update(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const data = req.validated.body;

    const updated = await Application.findOneAndUpdate(
      { _id: id, userId },
      {
        ...data,
        appliedAt: data.appliedAt ? new Date(data.appliedAt) : undefined,
        nextFollowUpAt: data.nextFollowUpAt ? new Date(data.nextFollowUpAt) : undefined,
      },
      { new: true }
    );

    if (!updated) throw new ApiError(404, "Application not found");
    res.json(updated);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const deleted = await Application.findOneAndDelete({ _id: id, userId });
    if (!deleted) throw new ApiError(404, "Application not found");

    res.status(204).send();
  } catch (e) { next(e); }
}

export async function stats(req, res, next) {
  try {
    const userId = req.user.id;

    const agg = await Application.aggregate([
      { $match: { userId: new (await import("mongoose")).default.Types.ObjectId(userId) } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $project: { status: "$_id", count: 1, _id: 0 } },
    ]);

    res.json({ byStatus: agg });
  } catch (e) { next(e); }
}
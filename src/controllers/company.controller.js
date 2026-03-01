
import { z } from "zod";
import { Company } from "../models/Company.js";
import { ApiError } from "../utils/apiError.js";

export const createSchema = {
  body: z.object({
    name: z.string().min(2),
    website: z.string().url().optional(),
    location: z.string().optional(),
    industry: z.string().optional(),
  }),
};

export async function create(req, res, next) {
  try {
    const company = await Company.create({ userId: req.user.id, ...req.validated.body });
    res.status(201).json(company);
  } catch (e) { next(e); }
}

export async function list(req, res, next) {
  try {
    const items = await Company.find({ userId: req.user.id }).sort("-updatedAt");
    res.json(items);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const deleted = await Company.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) throw new ApiError(404, "Company not found");
    res.status(204).send();
  } catch (e) { next(e); }
}
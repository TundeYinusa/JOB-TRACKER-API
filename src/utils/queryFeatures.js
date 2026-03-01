
export function buildAppQuery(q) {
  const filter = {};
  if (q.status) filter.status = q.status;
  if (q.companyId) filter.companyId = q.companyId;

  // tag=remote -> tags contains "remote"
  if (q.tag) filter.tags = q.tag;

  // date filters for follow ups
  if (q.followUpFrom || q.followUpTo) {
    filter.nextFollowUpAt = {};
    if (q.followUpFrom) filter.nextFollowUpAt.$gte = new Date(q.followUpFrom);
    if (q.followUpTo) filter.nextFollowUpAt.$lte = new Date(q.followUpTo);
  }

  const page = Math.max(parseInt(q.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(q.limit || "10", 10), 1), 50);
  const skip = (page - 1) * limit;

  const sort = q.sort || "-updatedAt"; // e.g. "status,createdAt" or "-createdAt"
  const search = q.search?.trim();

  return { filter, page, limit, skip, sort, search };
}
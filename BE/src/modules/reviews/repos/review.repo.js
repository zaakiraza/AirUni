import { Review } from "../models/review.model.js";

export const reviewRepo = {
  create: (data) => Review.create(data),
  listForUser: (userId) => Review.find({ reviewee: userId }).sort({ createdAt: -1 }).populate("reviewer", "name").limit(50),
  stats: async (userId) => {
    const [row] = await Review.aggregate([
      { $match: { reviewee: userId } },
      { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    return { average: row ? Math.round(row.average * 10) / 10 : 0, count: row?.count ?? 0 };
  },
  // exchange ids (as strings) that `reviewerId` has already reviewed
  reviewedExchangeIds: async (reviewerId, exchangeIds) =>
    new Set((await Review.find({ reviewer: reviewerId, exchange: { $in: exchangeIds } }).select("exchange")).map((r) => String(r.exchange))),
};

import mongoose from "mongoose";
import { reviewRepo } from "../repos/review.repo.js";
import { exchangeRepo } from "../../exchanges/repos/exchange.repo.js";
import { userRepo } from "../../users/repos/user.repo.js";
import { ApiError } from "../../../utils/ApiError.js";
import { EXCHANGE_STATUS } from "../../../constants/exchangeStatus.js";

const idOf = (v) => String(v._id ?? v.id ?? v);

export const reviewService = {
  async create(me, { exchangeId, rating, comment }) {
    const exchange = await exchangeRepo.findById(exchangeId);
    const parties = exchange ? [idOf(exchange.requester), idOf(exchange.recipient)] : [];
    if (!exchange || !parties.includes(me.id)) throw new ApiError(404, "Exchange not found");
    if (exchange.status !== EXCHANGE_STATUS.COMPLETED) throw new ApiError(409, "You can only review completed exchanges");

    const reviewee = parties.find((p) => p !== me.id);
    try {
      return await reviewRepo.create({ exchange: exchange._id, reviewer: me._id, reviewee, rating, comment });
    } catch (err) {
      if (err.code === 11000) throw new ApiError(409, "You already reviewed this exchange");
      throw err;
    }
  },

  async forUser(userId) {
    if (!(await userRepo.findById(userId))) throw new ApiError(404, "Student not found");
    const oid = new mongoose.Types.ObjectId(userId);
    const [reviews, stats, completedSwaps] = await Promise.all([
      reviewRepo.listForUser(oid),
      reviewRepo.stats(oid),
      exchangeRepo.countCompleted(oid),
    ]);
    return { ...stats, completedSwaps, reviews };
  },
};

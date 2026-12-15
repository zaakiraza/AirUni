import { reviewService } from "../services/review.service.js";

export const reviewController = {
  create: async (req, res) => res.created({ review: await reviewService.create(req.user, req.body) }, "Review submitted"),
  forUser: async (req, res) => res.success(await reviewService.forUser(req.params.id)),
};

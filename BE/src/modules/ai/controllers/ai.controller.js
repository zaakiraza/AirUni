import { aiService } from "../services/ai.service.js";

export const aiController = {
  suggestSkills: async (req, res) => res.success(await aiService.suggestSkills(req.user, req.body)),
  requestMessage: async (req, res) => res.success(await aiService.requestMessage(req.user, req.body)),
  matchInsight: async (req, res) => res.success(await aiService.matchInsight(req.user, req.body)),
};

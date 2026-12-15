import { matchService } from "../services/match.service.js";

export const matchController = {
  list: async (req, res) =>
    res.success({ matches: await matchService.list(req.user, req.validatedQuery) }),
  withUser: async (req, res) =>
    res.success({ match: await matchService.withUser(req.user, req.params.id) }),
};

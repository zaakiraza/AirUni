import { exchangeService } from "../services/exchange.service.js";

export const exchangeController = {
  create: async (req, res) =>
    res.created({ exchange: await exchangeService.create(req.user, req.body) }, "Request sent"),
  list: async (req, res) => res.success({ exchanges: await exchangeService.list(req.user, req.validatedQuery) }),
  get: async (req, res) => res.success({ exchange: await exchangeService.get(req.user, req.params.id) }),
  act: async (req, res) =>
    res.success({ exchange: await exchangeService.act(req.user, req.params.id, req.body.action) }, "Exchange updated"),
  summary: async (req, res) => res.success(await exchangeService.summary(req.user)),
};

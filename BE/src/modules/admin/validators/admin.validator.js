import { z } from "zod";
import { EXCHANGE_STATUS } from "../../../constants/exchangeStatus.js";

export const listUsersQuerySchema = z.object({ q: z.string().trim().max(100).optional() });

export const listExchangesQuerySchema = z.object({
  status: z.enum(Object.values(EXCHANGE_STATUS)).optional(),
});

export const setExchangeStatusSchema = z.object({
  status: z.enum(Object.values(EXCHANGE_STATUS)),
});

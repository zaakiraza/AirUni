import { z } from "zod";
import { EXCHANGE_STATUS } from "../../../constants/exchangeStatus.js";

const objectId = (label) => z.string().regex(/^[a-f\d]{24}$/i, `Invalid ${label}`);

export const createExchangeSchema = z.object({
  recipientId: objectId("recipient"),
  offerSkillId: objectId("skill you teach"),
  wantSkillId: objectId("skill you want to learn"),
  message: z.string().trim().max(500, "Message must be at most 500 characters").default(""),
});

export const exchangeActionSchema = z.object({
  action: z.enum(["accept", "reject", "cancel", "complete"]),
});

export const listExchangesQuerySchema = z.object({
  status: z.enum(Object.values(EXCHANGE_STATUS)).optional(),
  box: z.enum(["incoming", "outgoing", "all"]).default("all"),
});

export const exchangeIdParamSchema = z.object({ id: objectId("exchange id") });

import mongoose from "mongoose";
import { EXCHANGE_STATUS } from "../../../constants/exchangeStatus.js";

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model, required: true });

const exchangeSchema = new mongoose.Schema(
  {
    requester: { ...ref("User"), index: true },
    recipient: { ...ref("User"), index: true },
    offerSkill: ref("Skill"), // skill the requester teaches
    wantSkill: ref("Skill"), // skill the requester wants to learn (taught by recipient)
    message: { type: String, trim: true, default: "" },
    status: { type: String, enum: Object.values(EXCHANGE_STATUS), default: EXCHANGE_STATUS.PENDING, index: true },
    respondedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

exchangeSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Exchange = mongoose.model("Exchange", exchangeSchema);

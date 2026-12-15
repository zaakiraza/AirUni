import { Exchange } from "../models/exchange.model.js";

const POPULATE = [
  { path: "requester", select: "name university department" },
  { path: "recipient", select: "name university department" },
  { path: "offerSkill", select: "name category" },
  { path: "wantSkill", select: "name category" },
];

export const exchangeRepo = {
  create: async (data) => {
    const doc = await Exchange.create(data);
    return Exchange.findById(doc.id).populate(POPULATE);
  },
  findById: (id) => Exchange.findById(id).populate(POPULATE),
  findDuplicatePending: ({ requester, recipient, offerSkill, wantSkill }) =>
    Exchange.findOne({ requester, recipient, offerSkill, wantSkill, status: "pending" }),
  listForUser: (userId, { status, box }) => {
    const mine =
      box === "incoming" ? { recipient: userId } : box === "outgoing" ? { requester: userId } : { $or: [{ requester: userId }, { recipient: userId }] };
    return Exchange.find(status ? { ...mine, status } : mine).sort({ updatedAt: -1 }).populate(POPULATE);
  },
  updateStatus: (id, data) =>
    Exchange.findByIdAndUpdate(id, data, { returnDocument: "after" }).populate(POPULATE),
  countByStatus: (userId) =>
    Exchange.aggregate([
      { $match: { $or: [{ requester: userId }, { recipient: userId }] } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  countIncomingPending: (userId) => Exchange.countDocuments({ recipient: userId, status: "pending" }),
};

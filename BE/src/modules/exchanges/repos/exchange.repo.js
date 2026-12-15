import { Exchange } from "../models/exchange.model.js";

const POPULATE = [
  { path: "requester", select: "name university department email phone" },
  { path: "recipient", select: "name university department email phone" },
  { path: "offerSkill", select: "name category" },
  { path: "wantSkill", select: "name category" },
];

export const exchangeRepo = {
  create: async (data) => {
    const doc = await Exchange.create(data);
    return Exchange.findById(doc.id).populate(POPULATE);
  },
  findById: (id) => Exchange.findById(id).populate(POPULATE),
  listAll: ({ status } = {}) => Exchange.find(status ? { status } : {}).sort({ updatedAt: -1 }).populate(POPULATE),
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
  countCompleted: (userId) =>
    Exchange.countDocuments({ status: "completed", $or: [{ requester: userId }, { recipient: userId }] }),
  // ids of everyone this user has an ACCEPTED (active) swap with, in either direction
  activePartnerIds: async (userId) => {
    const rows = await Exchange.find({ status: "accepted", $or: [{ requester: userId }, { recipient: userId }] }).select("requester recipient").lean();
    return [...new Set(rows.map((r) => String(String(r.requester) === String(userId) ? r.recipient : r.requester)))];
  },
  findActiveBetween: (a, b) =>
    Exchange.findOne({ status: "accepted", $or: [{ requester: a, recipient: b }, { requester: b, recipient: a }] }),
  countIncomingPending: (userId) => Exchange.countDocuments({ recipient: userId, status: "pending" }),
};

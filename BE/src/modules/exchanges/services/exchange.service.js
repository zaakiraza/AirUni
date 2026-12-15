import mongoose from "mongoose";
import { exchangeRepo } from "../repos/exchange.repo.js";
import { userRepo } from "../../users/repos/user.repo.js";
import { reviewRepo } from "../../reviews/repos/review.repo.js";
import { notifyExchange } from "../../notifications/services/notification.service.js";
import { ApiError } from "../../../utils/ApiError.js";
import { EXCHANGE_STATUS as S } from "../../../constants/exchangeStatus.js";

const idOf = (v) => String(v._id ?? v.id ?? v);
const has = (skills, skillId) => skills.some((s) => idOf(s) === skillId);

// action -> who may do it, from which statuses, resulting status
const TRANSITIONS = {
  accept: { by: "recipient", from: [S.PENDING], to: S.ACCEPTED },
  reject: { by: "recipient", from: [S.PENDING], to: S.REJECTED },
  cancel: { by: "requester", from: [S.PENDING], to: S.CANCELLED },
  complete: { by: "either", from: [S.ACCEPTED], to: S.COMPLETED },
};

// Contact details (email/phone) are only revealed once a swap is accepted or completed
const CONTACT_VISIBLE = [S.ACCEPTED, S.COMPLETED];

function present(exchange, reviewed) {
  const json = exchange.toJSON();
  json.reviewedByMe = reviewed.has(String(exchange._id));
  if (!CONTACT_VISIBLE.includes(exchange.status)) {
    for (const party of [json.requester, json.recipient]) {
      delete party.email;
      delete party.phone;
    }
  }
  return json;
}

async function presentMany(me, exchanges) {
  const reviewed = await reviewRepo.reviewedExchangeIds(me._id, exchanges.map((e) => e._id));
  return exchanges.map((e) => present(e, reviewed));
}

async function loadForParticipant(userId, id) {
  const exchange = await exchangeRepo.findById(id);
  // 404 for outsiders too, so exchange ids can't be probed
  if (!exchange || ![idOf(exchange.requester), idOf(exchange.recipient)].includes(userId)) {
    throw new ApiError(404, "Exchange not found");
  }
  return exchange;
}

export const exchangeService = {
  async create(me, { recipientId, offerSkillId, wantSkillId, message }) {
    if (recipientId === me.id) throw new ApiError(400, "You cannot send a request to yourself");
    const recipient = await userRepo.findById(recipientId);
    if (!recipient) throw new ApiError(404, "Student not found");
    if (!has(me.offeredSkills, offerSkillId)) throw new ApiError(400, "You can only offer skills listed on your profile");
    if (!has(recipient.offeredSkills, wantSkillId)) throw new ApiError(400, `${recipient.name} doesn't offer that skill`);

    const data = {
      requester: me._id,
      recipient: recipient._id,
      offerSkill: new mongoose.Types.ObjectId(offerSkillId),
      wantSkill: new mongoose.Types.ObjectId(wantSkillId),
    };
    if (await exchangeRepo.findActiveBetween(me._id, recipient._id)) {
      throw new ApiError(409, `You already have an active swap with ${recipient.name}. Finish it before starting another.`, undefined, "ACTIVE_SWAP_EXISTS");
    }
    if (await exchangeRepo.findDuplicatePending(data)) {
      throw new ApiError(409, "You already have a pending request for this swap");
    }
    const created = await exchangeRepo.create({ ...data, message });
    notifyExchange("created", created, me.id);
    return (await presentMany(me, [created]))[0];
  },

  async list(me, query) {
    return presentMany(me, await exchangeRepo.listForUser(me._id, query));
  },

  async get(me, id) {
    return (await presentMany(me, [await loadForParticipant(me.id, id)]))[0];
  },

  async act(me, id, action) {
    const exchange = await loadForParticipant(me.id, id);
    const rule = TRANSITIONS[action];
    const isRecipient = idOf(exchange.recipient) === me.id;
    const isRequester = idOf(exchange.requester) === me.id;

    if (rule.by === "recipient" && !isRecipient) throw new ApiError(403, "Only the receiver can do this");
    if (rule.by === "requester" && !isRequester) throw new ApiError(403, "Only the sender can do this");
    if (!rule.from.includes(exchange.status)) {
      throw new ApiError(409, `Cannot ${action} an exchange that is ${exchange.status}`);
    }
    const now = new Date();
    const updated = await exchangeRepo.updateStatus(id, {
      status: rule.to,
      ...(rule.to === S.COMPLETED ? { completedAt: now } : { respondedAt: now }),
    });
    notifyExchange({ accepted: "accepted", rejected: "rejected", cancelled: "cancelled", completed: "completed" }[rule.to], updated, me.id);
    return (await presentMany(me, [updated]))[0];
  },

  async summary(me) {
    const [rows, incomingPending, activePartnerIds] = await Promise.all([
      exchangeRepo.countByStatus(me._id),
      exchangeRepo.countIncomingPending(me._id),
      exchangeRepo.activePartnerIds(me._id),
    ]);
    const counts = Object.fromEntries(Object.values(S).map((s) => [s, 0]));
    rows.forEach((r) => (counts[r._id] = r.count));
    return { ...counts, incomingPending, activePartnerIds };
  },
};

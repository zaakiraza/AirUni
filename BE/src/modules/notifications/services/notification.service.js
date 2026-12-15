import { sendEmail } from "./email.service.js";
import { exchangeEmail } from "./templates.js";

const idOf = (v) => String(v._id ?? v.id ?? v);

// Who gets told what. `exchange` is a populated Exchange (requester/recipient with name + email).
// actorId = user who did the action (null for admin overrides -> both parties are notified).
function recipientsFor(event, exchange, actorId) {
  const { requester, recipient } = exchange;
  if (event === "created") return [[recipient, requester]];
  if (event === "accepted" || event === "rejected") return [[requester, recipient]];
  if (event === "cancelled") return [[recipient, requester]];
  // completed / admin: tell the party that did NOT act (admin acted -> tell both)
  const targets = [];
  if (!actorId || idOf(requester) !== actorId) targets.push([requester, recipient]);
  if (!actorId || idOf(recipient) !== actorId) targets.push([recipient, requester]);
  return targets;
}

// Fire-and-forget: a failing email must never break the request that triggered it.
export function notifyExchange(event, exchange, actorId = null) {
  const pairs = recipientsFor(event, exchange, actorId);
  for (const [to, other] of pairs) {
    if (!to?.email) continue;
    const mail = exchangeEmail({
      event,
      recipientName: to.name.split(" ")[0],
      otherName: other.name,
      teach: exchange.offerSkill.name,
      learn: exchange.wantSkill.name,
      status: exchange.status,
    });
    sendEmail({ to: to.email, ...mail }).catch((err) => console.warn(`Notification email to ${to.email} failed:`, err.message));
  }
}

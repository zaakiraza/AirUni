import { env } from "../../../config/env.js";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Simple branded email layout. `body` is trusted HTML built from escaped values below.
function layout({ heading, body, ctaText, ctaPath }) {
  const url = ctaPath ? `${env.clientUrl}${ctaPath}` : null;
  return `<!doctype html><html><body style="margin:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#22201d">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
    <table width="520" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e8e3da">
      <tr><td style="background:#0f766e;color:#ffffff;padding:20px 28px;font-size:20px;font-weight:bold">TaleemLink</td></tr>
      <tr><td style="padding:28px">
        <h2 style="margin:0 0 12px;font-size:20px">${esc(heading)}</h2>
        <div style="font-size:15px;line-height:1.6">${body}</div>
        ${url ? `<p style="margin:24px 0 0"><a href="${url}" style="background:#0f766e;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">${esc(ctaText)}</a></p>` : ""}
      </td></tr>
      <tr><td style="padding:16px 28px;color:#6f6a63;font-size:12px;border-top:1px solid #e8e3da">You are receiving this because you have a TaleemLink account.</td></tr>
    </table>
  </td></tr></table></body></html>`;
}

export function otpEmail({ name, otp, minutes }) {
  return {
    subject: `${otp} is your TaleemLink verification code`,
    text: `Hi ${name}, your TaleemLink verification code is ${otp}. It expires in ${minutes} minutes. If you did not sign up, ignore this email.`,
    html: layout({
      heading: "Verify your email",
      body: `<p>Hi ${esc(name)}, use this code to finish creating your account:</p>
        <p style="font-size:34px;letter-spacing:8px;font-weight:bold;margin:16px 0;color:#0f766e">${esc(otp)}</p>
        <p style="color:#6f6a63">The code expires in ${minutes} minutes. If you did not sign up, you can ignore this email.</p>`,
    }),
  };
}

// event: created | accepted | rejected | cancelled | completed | admin
export function exchangeEmail({ event, recipientName, otherName, teach, learn, status }) {
  // teach/learn are from the REQUESTER's point of view: requester teaches `teach`, learns `learn`
  const swap = `<p style="background:#f6f3ee;padding:12px 16px;border-radius:10px;margin:14px 0"><b>${esc(teach)}</b> &#8644; <b>${esc(learn)}</b></p>`;
  const swapText = `${teach} <-> ${learn}`;
  const content = {
    created: {
      subject: `${otherName} sent you a skill swap request`,
      heading: "New skill swap request",
      line: `${otherName} would like to teach you ${teach} in exchange for learning ${learn} from you.`,
      cta: "Review request",
    },
    accepted: {
      subject: `${otherName} accepted your request`,
      heading: "Your request was accepted",
      line: `${otherName} accepted your swap (${swapText}). Open TaleemLink to see their contact details and plan your sessions.`,
      cta: "View contact details",
    },
    rejected: {
      subject: `${otherName} declined your request`,
      heading: "Your request was declined",
      line: `${otherName} declined your swap request (${swapText}). Don't worry, there are plenty of other partners to try.`,
      cta: "Find other matches",
      path: "/matches",
    },
    cancelled: {
      subject: `${otherName} cancelled their request`,
      heading: "A request was cancelled",
      line: `${otherName} cancelled their swap request (${swapText}).`,
      cta: "Open dashboard",
    },
    completed: {
      subject: `Your swap with ${otherName} is complete`,
      heading: "Swap completed",
      line: `Your swap (${swapText}) with ${otherName} was marked as completed. Leave a review to help other students.`,
      cta: "Leave a review",
    },
    admin: {
      subject: `An administrator updated your swap with ${otherName}`,
      heading: "Exchange status updated",
      line: `An administrator changed the status of your swap with ${otherName} (${swapText}) to "${status}".`,
      cta: "Open dashboard",
    },
  }[event];

  return {
    subject: content.subject,
    text: `Hi ${recipientName}, ${content.line} ${env.clientUrl}${content.path ?? "/dashboard"}`,
    html: layout({
      heading: content.heading,
      body: `<p>Hi ${esc(recipientName)},</p><p>${esc(content.line)}</p>${swap}`,
      ctaText: content.cta,
      ctaPath: content.path ?? "/dashboard",
    }),
  };
}

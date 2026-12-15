import { userRepo } from "../../users/repos/user.repo.js";
import { toStudent, skillView } from "../../skills/services/skill.service.js";
import { ApiError } from "../../../utils/ApiError.js";

const id = (s) => String(s._id ?? s.id);

// Compare `me` with `other` using skill ids (works for mongoose docs and lean objects).
//  theyTeach: skills I want that they offer   (I learn)
//  youTeach:  skills they want that I offer   (I teach)
export function computeMatch(me, other) {
  const wantedByMe = new Set(me.desiredSkills.map(id));
  const wantedByThem = new Set(other.desiredSkills.map(id));
  const theyTeach = other.offeredSkills.filter((s) => wantedByMe.has(id(s))).map(skillView);
  const youTeach = me.offeredSkills.filter((s) => wantedByThem.has(id(s))).map(skillView);
  if (!theyTeach.length && !youTeach.length) return null;

  const coverageMe = me.desiredSkills.length ? theyTeach.length / me.desiredSkills.length : 0;
  const coverageThem = other.desiredSkills.length ? youTeach.length / other.desiredSkills.length : 0;
  const mutual = theyTeach.length > 0 && youTeach.length > 0;

  // Mutual swaps score 50-100; one-sided matches max out at 45
  const score = mutual
    ? Math.round(50 + 50 * ((coverageMe + coverageThem) / 2))
    : Math.round(45 * (theyTeach.length ? coverageMe : coverageThem));

  const parts = [];
  if (youTeach.length) parts.push(`You teach ${youTeach.map((s) => s.name).join(", ")}`);
  if (theyTeach.length) parts.push(`they teach ${theyTeach.map((s) => s.name).join(", ")}`);

  return {
    type: mutual ? "mutual" : "partial",
    score,
    youTeach,
    theyTeach,
    reason: parts.join(" ↔ ") + (mutual ? "" : " (one-way)"),
  };
}

export const matchService = {
  async list(me, { type, limit }) {
    const others = await userRepo.findAllPublic(me.id);
    return others
      .map((o) => ({ student: toStudent(o), match: computeMatch(me, o) }))
      .filter((r) => r.match && (type === "all" || r.match.type === "mutual"))
      .map((r) => ({ ...r.match, student: r.student }))
      .sort((a, b) => (b.type === "mutual") - (a.type === "mutual") || b.score - a.score || a.student.name.localeCompare(b.student.name))
      .slice(0, limit);
  },

  async withUser(me, otherId) {
    const other = await userRepo.findById(otherId);
    if (!other) throw new ApiError(404, "Student not found");
    return computeMatch(me, other);
  },
};

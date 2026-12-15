import { userRepo } from "../../users/repos/user.repo.js";
import { ApiError } from "../../../utils/ApiError.js";
import { pairSkills } from "../utils/skillMatcher.js";

// Compare `me` with `other`.
//  theyTeach: things I want that they offer   (I learn)
//  youTeach:  things they want that I offer   (I teach)
export function computeMatch(me, other) {
  const theyTeach = pairSkills(me.desiredSkills, other.offeredSkills).map((p) => ({ want: p.wanted, offer: p.offered }));
  const youTeach = pairSkills(other.desiredSkills, me.offeredSkills).map((p) => ({ want: p.wanted, offer: p.offered }));
  if (!theyTeach.length && !youTeach.length) return null;

  const coverageMe = me.desiredSkills.length ? theyTeach.length / me.desiredSkills.length : 0;
  const coverageThem = other.desiredSkills.length ? youTeach.length / other.desiredSkills.length : 0;
  const mutual = theyTeach.length > 0 && youTeach.length > 0;

  // Mutual swaps score 50-100; one-sided matches max out at 45
  const score = mutual
    ? Math.round(50 + 50 * ((coverageMe + coverageThem) / 2))
    : Math.round(45 * (theyTeach.length ? coverageMe : coverageThem));

  const parts = [];
  if (youTeach.length) parts.push(`You teach ${youTeach.map((s) => s.offer).join(", ")}`);
  if (theyTeach.length) parts.push(`they teach ${theyTeach.map((s) => s.offer).join(", ")}`);

  return {
    type: mutual ? "mutual" : "partial",
    score,
    youTeach,
    theyTeach,
    reason: parts.join(" ↔ ") + (mutual ? "" : " (one-way)"),
  };
}

const toStudent = ({ _id, ...rest }) => ({ id: _id, ...rest });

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

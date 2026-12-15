import { userRepo } from "../../users/repos/user.repo.js";
import { CATALOG, CATEGORY_NAMES, categorize } from "../data/catalog.js";

const key = (s) => s.toLowerCase();
const toStudent = ({ _id, ...rest }) => ({ id: _id, ...rest });
const hasSkill = (list, skill) => list.some((s) => key(s) === key(skill));

export const skillService = {
  categories: () => ({
    categories: CATEGORY_NAMES,
    suggestions: CATALOG.flatMap((c) => c.suggestions),
  }),

  // Marketplace skill cards: each skill with who offers / wants it
  async listSkills(meId, { q, category, type }) {
    const users = await userRepo.findAllPublic(meId);
    const map = new Map();
    for (const u of users) {
      for (const [list, field] of [[u.offeredSkills, "offerers"], [u.desiredSkills, "seekers"]]) {
        for (const name of list) {
          const k = key(name);
          if (!map.has(k)) map.set(k, { name, category: categorize(name), offerers: [], seekers: [] });
          map.get(k)[field].push({ id: u._id, name: u.name });
        }
      }
    }
    const primary = type === "desired" ? "seekers" : "offerers";
    return [...map.values()]
      .filter((s) => s[primary].length)
      .filter((s) => !category || s.category === category)
      .filter((s) => !q || key(s.name).includes(key(q)))
      .map((s) => ({
        name: s.name,
        category: s.category,
        offeredCount: s.offerers.length,
        wantedCount: s.seekers.length,
        people: s[primary].slice(0, 4),
      }))
      .sort((a, b) => b.offeredCount + b.wantedCount - (a.offeredCount + a.wantedCount) || a.name.localeCompare(b.name));
  },

  // Student discovery with search + filters + pagination
  async listStudents(meId, { q, category, skill, type, page, limit }) {
    const users = await userRepo.findAllPublic(meId);
    const pools = (u) =>
      type === "offered" ? u.offeredSkills : type === "desired" ? u.desiredSkills : [...u.offeredSkills, ...u.desiredSkills];

    const filtered = users.filter((u) => {
      const skills = pools(u);
      if (skill && !hasSkill(skills, skill)) return false;
      if (category && !skills.some((s) => categorize(s) === category)) return false;
      if (q) {
        const needle = key(q);
        const haystack = [u.name, u.university, u.department, ...skills].filter(Boolean).map(key);
        if (!haystack.some((h) => h.includes(needle))) return false;
      }
      return true;
    });

    filtered.sort((a, b) => a.name.localeCompare(b.name));
    const total = filtered.length;
    const students = filtered.slice((page - 1) * limit, page * limit).map(toStudent);
    return { students, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  },
};

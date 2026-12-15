import { userRepo } from "../../users/repos/user.repo.js";
import { CATALOG, CATEGORY_NAMES } from "../data/catalog.js";
import { skillKey } from "../utils/skillKey.js";

const skillView = (s) => ({ id: s._id, name: s.name, category: s.category });
const toStudent = ({ _id, offeredSkills, desiredSkills, ...rest }) => ({
  id: _id,
  ...rest,
  offeredSkills: offeredSkills.map(skillView),
  desiredSkills: desiredSkills.map(skillView),
});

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
        for (const s of list) {
          const id = String(s._id);
          if (!map.has(id)) map.set(id, { skill: skillView(s), offerers: [], seekers: [] });
          map.get(id)[field].push({ id: u._id, name: u.name });
        }
      }
    }
    const primary = type === "desired" ? "seekers" : "offerers";
    return [...map.values()]
      .filter((e) => e[primary].length)
      .filter((e) => !category || e.skill.category === category)
      .filter((e) => !q || e.skill.name.toLowerCase().includes(q.toLowerCase()))
      .map((e) => ({
        id: e.skill.id,
        name: e.skill.name,
        category: e.skill.category,
        offeredCount: e.offerers.length,
        wantedCount: e.seekers.length,
        people: e[primary].slice(0, 4),
      }))
      .sort((a, b) => b.offeredCount + b.wantedCount - (a.offeredCount + a.wantedCount) || a.name.localeCompare(b.name));
  },

  // Student discovery with search + filters + pagination
  async listStudents(meId, { q, category, skill, type, page, limit }) {
    const users = await userRepo.findAllPublic(meId);
    const pools = (u) =>
      type === "offered" ? u.offeredSkills : type === "desired" ? u.desiredSkills : [...u.offeredSkills, ...u.desiredSkills];
    const skillK = skill ? skillKey(skill) : null;

    const filtered = users.filter((u) => {
      const skills = pools(u);
      if (skillK && !skills.some((s) => s.key === skillK)) return false;
      if (category && !skills.some((s) => s.category === category)) return false;
      if (q) {
        const needle = q.toLowerCase();
        const haystack = [u.name, u.university, u.department, ...skills.map((s) => s.name)].filter(Boolean).map((h) => h.toLowerCase());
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

export { toStudent, skillView };

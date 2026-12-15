import { skillRepo } from "../repos/skill.repo.js";
import { categorize } from "../data/catalog.js";
import { skillKey } from "../utils/skillKey.js";

// Turn free-text names into Skill documents (find-or-create), de-duplicated by canonical key.
export async function resolveSkillIds(names = []) {
  const entries = new Map();
  for (const raw of names) {
    const name = raw.trim();
    const key = skillKey(name);
    if (name && key && !entries.has(key)) entries.set(key, { name, key, category: categorize(name) });
  }
  const keys = [...entries.keys()];
  if (!keys.length) return [];

  let existing = await skillRepo.findByKeys(keys);
  const have = new Set(existing.map((s) => s.key));
  const missing = keys.filter((k) => !have.has(k)).map((k) => entries.get(k));
  if (missing.length) {
    try {
      await skillRepo.createMany(missing);
    } catch (err) {
      if (err.code !== 11000 && !err.writeErrors) throw err; // concurrent create: fine, refetch below
    }
    existing = await skillRepo.findByKeys(keys);
  }
  const byKey = new Map(existing.map((s) => [s.key, s._id]));
  return keys.map((k) => byKey.get(k)).filter(Boolean);
}

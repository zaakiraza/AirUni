// Fuzzy skill comparison so "Graphic Design" == "Graphic Designing" and "Python" == "Python Programming".
const GENERIC = new Set(["programming", "coding", "basics", "basic", "skills", "skill", "course", "advanced", "beginner", "tutoring", "and", "the", "of"]);

const stem = (w) =>
  w.length > 4 ? w.replace(/(ing|ers|er|ed|es|s)$/, "") : w;

export function skillTokens(skill) {
  const words = skill
    .toLowerCase()
    .replace(/c\+\+/g, "cpp")
    .replace(/c#/g, "csharp")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const meaningful = words.filter((w) => !GENERIC.has(w)).map(stem);
  return new Set(meaningful.length ? meaningful : words.map(stem));
}

// Two skills match when one token-set is contained in the other
export function skillsMatch(a, b) {
  const A = skillTokens(a);
  const B = skillTokens(b);
  if (!A.size || !B.size) return false;
  const [small, big] = A.size <= B.size ? [A, B] : [B, A];
  return [...small].every((t) => big.has(t));
}

// For each skill in `wanted`, find the first skill in `offered` that satisfies it
export function pairSkills(wanted, offered) {
  const pairs = [];
  for (const w of wanted) {
    const o = offered.find((x) => skillsMatch(w, x));
    if (o) pairs.push({ wanted: w, offered: o });
  }
  return pairs;
}

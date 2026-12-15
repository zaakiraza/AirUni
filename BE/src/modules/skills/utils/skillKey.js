// Canonical key so spelling variants map to ONE skill:
// "Graphic Design" / "Graphic Designing" -> "design graphic";  "Python" / "Python Programming" -> "python"
const GENERIC = new Set(["programming", "coding", "basics", "basic", "skills", "skill", "course", "advanced", "beginner", "tutoring", "and", "the", "of"]);
const stem = (w) => (w.length > 4 ? w.replace(/(ing|ers|er|ed|es|s)$/, "") : w);

export function skillKey(name) {
  const words = name
    .toLowerCase()
    .replace(/c\+\+/g, "cpp")
    .replace(/c#/g, "csharp")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const meaningful = words.filter((w) => !GENERIC.has(w)).map(stem);
  return [...new Set(meaningful.length ? meaningful : words.map(stem))].sort().join(" ");
}

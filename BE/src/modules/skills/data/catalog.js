// Skill catalog: categories, keywords used to categorize free-text skills, and suggestions for the profile UI.
export const OTHER_CATEGORY = "Other";

export const CATALOG = [
  {
    name: "Programming",
    keywords: ["python", "java", "javascript", "typescript", "js", "c++", "c#", "react", "node", "express", "mongo", "sql", "html", "css", "php", "django", "flutter", "android", "programming", "coding", "web dev", "development", "git", "dsa", "algorithm", "machine learning", "data science", "cyber"],
    suggestions: ["Python Programming", "JavaScript", "React", "Node.js", "Java", "C++", "Web Development", "Mobile App Development", "Data Science", "SQL & Databases"],
  },
  {
    name: "Graphic Design",
    keywords: ["graphic", "design", "photoshop", "illustrator", "figma", "canva", "logo", "ui/ux", "ux", "branding", "poster"],
    suggestions: ["Graphic Designing", "Photoshop", "Illustrator", "Figma", "UI/UX Design", "Logo Design", "Canva"],
  },
  {
    name: "Video & Animation",
    keywords: ["video", "premiere", "after effects", "davinci", "animation", "motion", "editing", "youtube", "photography", "blender", "3d"],
    suggestions: ["Video Editing", "Premiere Pro", "After Effects", "Motion Graphics", "Animation", "Photography", "Blender 3D"],
  },
  {
    name: "Digital Marketing",
    keywords: ["marketing", "seo", "social media", "content", "ads", "facebook", "instagram", "email", "copywriting", "affiliate", "e-commerce", "ecommerce"],
    suggestions: ["Digital Marketing", "SEO", "Social Media Marketing", "Content Creation", "Google Ads", "Copywriting", "Email Marketing"],
  },
  {
    name: "Languages",
    keywords: ["english", "urdu", "arabic", "french", "german", "chinese", "spanish", "language", "ielts", "speaking"],
    suggestions: ["English Speaking", "IELTS Preparation", "Arabic", "French", "German", "Chinese"],
  },
  {
    name: "Academics",
    keywords: ["math", "physics", "chemistry", "statistics", "accounting", "economics", "research", "thesis", "finance", "calculus", "biology"],
    suggestions: ["Calculus", "Statistics", "Physics", "Accounting", "Research Writing", "Finance"],
  },
  {
    name: "Music & Arts",
    keywords: ["guitar", "piano", "singing", "music", "drawing", "sketch", "painting", "calligraphy", "art"],
    suggestions: ["Guitar", "Piano", "Singing", "Sketching", "Calligraphy"],
  },
];

export const CATEGORY_NAMES = [...CATALOG.map((c) => c.name), OTHER_CATEGORY];

const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Short keywords (<= 4 chars, e.g. "git", "sql", "art") must match whole words; longer ones can match anywhere.
const matchers = CATALOG.map((c) => ({
  name: c.name,
  tests: c.keywords.map((k) =>
    k.length <= 4 ? new RegExp(`(^|[^a-z0-9])${esc(k)}($|[^a-z0-9])`) : { test: (s) => s.includes(k) },
  ),
}));

export function categorize(skill) {
  const s = skill.toLowerCase();
  const hit = matchers.find((m) => m.tests.some((t) => t.test(s)));
  return hit ? hit.name : OTHER_CATEGORY;
}

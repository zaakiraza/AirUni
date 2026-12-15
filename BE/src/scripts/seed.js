// Usage: npm run seed   (idempotent: skips students that already exist)
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { resolveSkillIds } from "../modules/skills/services/skill-resolver.service.js";
import { userRepo } from "../modules/users/repos/user.repo.js";

const PASSWORD = "password123";

const students = [
  // Example scenario from the problem statement
  ["Ayesha Khan", "ayesha@taleemlink.demo", "BS Software Engineering", "Loves visuals and branding.", ["Graphic Designing", "Photoshop", "Logo Design"], ["Python Programming"]],
  ["Bilal Ahmed", "bilal@taleemlink.demo", "BS Computer Science", "Backend dev who wants to design better.", ["Python Programming", "SQL & Databases"], ["Graphic Designing", "Figma"]],
  // More students for the marketplace
  ["Sara Malik", "sara@taleemlink.demo", "BBA", "Marketing nerd, content creator.", ["Digital Marketing", "SEO", "Content Creation"], ["Video Editing", "Photography"]],
  ["Hamza Raza", "hamza@taleemlink.demo", "BS Software Engineering", "Full-stack JS developer.", ["React", "Node.js", "JavaScript"], ["Digital Marketing", "UI/UX Design"]],
  ["Fatima Noor", "fatima@taleemlink.demo", "BS Media Studies", "Video editor and storyteller.", ["Video Editing", "Premiere Pro", "After Effects"], ["Python Programming", "SEO"]],
  ["Usman Tariq", "usman@taleemlink.demo", "BS Computer Science", "Data & ML enthusiast.", ["Data Science", "Python Programming", "Statistics"], ["Video Editing", "English Speaking"]],
  ["Zainab Ali", "zainab@taleemlink.demo", "BS Design", "UI/UX designer.", ["UI/UX Design", "Figma", "Illustrator"], ["React", "JavaScript"]],
  ["Ali Hassan", "ali@taleemlink.demo", "BS Electrical Engineering", "Guitarist and IELTS 8.0 scorer.", ["Guitar", "IELTS Preparation", "English Speaking"], ["Web Development", "Graphic Designing"]],
  ["Maryam Siddiqui", "maryam@taleemlink.demo", "BS Mathematics", "Math tutor.", ["Calculus", "Statistics", "Research Writing"], ["Digital Marketing", "Photoshop"]],
  ["Danish Iqbal", "danish@taleemlink.demo", "BS Computer Science", "Mobile app developer.", ["Mobile App Development", "Java", "Flutter"], ["UI/UX Design", "SEO"]],
  ["Hira Javed", "hira@taleemlink.demo", "BS Software Engineering", "Photographer and editor.", ["Photography", "Photoshop", "Video Editing"], ["JavaScript", "Python Programming"]],
  ["Saad Mehmood", "saad@taleemlink.demo", "BBA", "Social media manager.", ["Social Media Marketing", "Copywriting", "Google Ads"], ["Graphic Designing", "Web Development"]],
];

await connectDB();
const password = await bcrypt.hash(PASSWORD, 10);
let created = 0;
for (const [name, email, department, bio, offeredSkills, desiredSkills] of students) {
  if (await userRepo.findByEmail(email)) continue;
  await userRepo.create({
    name, email, password, emailVerified: true, university: "Air University", department, bio,
    offeredSkills: await resolveSkillIds(offeredSkills),
    desiredSkills: await resolveSkillIds(desiredSkills),
  });
  created++;
}
console.log(`Seeded ${created} new students (${students.length - created} already existed). Password for all: ${PASSWORD}`);
await mongoose.disconnect();

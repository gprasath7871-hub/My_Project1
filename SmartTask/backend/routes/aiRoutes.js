import { Router } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import auth from "../middleware/auth.js";
import Task from "../models/Task.js";

const router = Router();
router.use(auth);

router.post("/study-plan", async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.userId, completed: false }).sort({ dueDate: 1 }).limit(30);
    if (!tasks.length) return res.json({ plan: "You have no pending tasks. Great work! Add a task when you have something new to do." });

    const taskText = tasks.map((t, i) =>
      `${i + 1}. ${t.title} | Category: ${t.category} | Priority: ${t.priority} | Due: ${t.dueDate ? t.dueDate.toDateString() : "No date"}`
    ).join("\n");

    if (process.env.GEMINI_API_KEY) {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(
        `Create a realistic, simple one-day student study plan from these pending tasks. Prioritize urgent/high-priority tasks. Use time blocks, short breaks, and a brief tip. Do not invent deadlines.\n\n${taskText}`
      );
      return res.json({ plan: result.response.text() });
    }

    const high = tasks.filter(t => t.priority === "High");
    const other = tasks.filter(t => t.priority !== "High");
    const ordered = [...high, ...other];
    const plan = [
      "Your suggested study plan:",
      ...ordered.map((t, i) => `${i + 1}. ${i < 2 ? "First focus" : "Next"}: ${t.title} (${t.priority} priority, ${t.category}). Work for 25 minutes, then take a 5-minute break.`),
      "Tip: Start with one task, keep your phone away, and mark each task complete when finished."
    ].join("\n\n");
    res.json({ plan });
  } catch (error) { next(error); }
});

export default router;

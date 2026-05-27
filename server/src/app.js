const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Course = require("./models/Course");
const Assignment = require("./models/Assignment");
const Exam = require("./models/Exam");
const User = require("./models/User");
const protect = require("./middleware/authMiddleware");
const StudySession = require("./models/StudySession");

const app = express();

const OpenAI = require("openai").default;

const openai = new OpenAI({apikey: process.env.OPENAI_API_KEY,

});

app.use(cors());
app.use(express.json());

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

app.get("/", (req, res) => {
  res.json({ message: "StudyFlow AI backend is running" });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    app: "StudyFlow AI",
    message: "Frontend and backend are connected",
  });
});

// AUTH
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please fill all fields" });
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    token: generateToken(user._id),
  });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    token: generateToken(user._id),
  });
});

// COURSES
app.get("/api/courses", protect, async (req, res) => {
  const courses = await Course.find({ user: req.user._id }).sort({ _id: -1 });
  res.json(courses);
});

app.post("/api/courses", protect, async (req, res) => {
  const course = await Course.create({
    ...req.body,
    user: req.user._id,
  });

  res.status(201).json(course);
});

app.delete("/api/courses/:id", protect, async (req, res) => {
  await Course.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  res.json({ message: "Course deleted" });
});

// ASSIGNMENTS
app.get("/api/assignments", protect, async (req, res) => {
  const assignments = await Assignment.find({ user: req.user._id }).sort({
    _id: -1,
  });

  res.json(assignments);
});

app.post("/api/assignments", protect, async (req, res) => {
  const assignment = await Assignment.create({
    ...req.body,
    user: req.user._id,
  });

  res.status(201).json(assignment);
});

app.patch("/api/assignments/:id/toggle", protect, async (req, res) => {
  const assignment = await Assignment.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!assignment) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  assignment.completed = !assignment.completed;
  await assignment.save();

  res.json(assignment);
});

app.delete("/api/assignments/:id", protect, async (req, res) => {
  await Assignment.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  res.json({ message: "Assignment deleted" });
});

// EXAMS
app.get("/api/exams", protect, async (req, res) => {
  const exams = await Exam.find({ user: req.user._id }).sort({ _id: -1 });
  res.json(exams);
});

app.post("/api/exams", protect, async (req, res) => {
  const exam = await Exam.create({
    ...req.body,
    user: req.user._id,
  });

  res.status(201).json(exam);
});

app.delete("/api/exams/:id", protect, async (req, res) => {
  await Exam.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  res.json({ message: "Exam deleted" });
});

// STUDY SESSIONS
app.get("/api/study-sessions", protect, async (req, res) => {
  const sessions = await StudySession.find({ user: req.user._id }).sort({
    date: 1,
  });

  res.json(sessions);
});

app.post("/api/study-sessions", protect, async (req, res) => {
  const today = new Date().toISOString().split("T")[0];

  const existingSession = await StudySession.findOne({
    user: req.user._id,
    date: today,
  });

  if (existingSession) {
    existingSession.minutes += 25;
    existingSession.sessions += 1;
    await existingSession.save();

    return res.json(existingSession);
  }

  const newSession = await StudySession.create({
    date: today,
    minutes: 25,
    sessions: 1,
    user: req.user._id,
  });

  res.status(201).json(newSession);
});

// AI STUDY PLANNER
app.post("/api/ai/study-plan", protect, async (req, res) => {
  try{ 
    const { subject, examDate, chapters, difficulty } = req.body;
    if (!subject || !exanDate ||!chapters ){
      return res.status(400).json({message: "Missing required fields" });
    }

    const prompt ='create a lear student study plan.Subject: ${subject},Exam date: ${examDate},Chapters/Topic: ${chapters},Difficulty: ${difficulty},Return the answer as a numbered daily plan.Each day should include: - topic to Study,- focus time,- practice task,- review task';
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages:[
        {
          role: "system",
          content: "You are a helpful academic study planner for college students. Be clear, practical, and organized.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    res.json({
      plan: completion.choices[0].message.content,
    });
  }
  catch (error){
    console.error("AI planner error:", error.message);
    res.status(500).json({ message: "AI planner failed"});
  }
  /*const { subject, examDate, chapters, difficulty } = req.body;

  if (!subject || !examDate || !chapters) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const today = new Date();
  const exam = new Date(examDate);
  const diffTime = exam - today;
  const daysLeft = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  const chapterList = chapters
    .split(",")
    .map((chapter) => chapter.trim())
    .filter(Boolean);

  const plan = [];

  for (let i = 1; i <= daysLeft; i++) {
    const chapter = chapterList[(i - 1) % chapterList.length];

    plan.push({
      day: i,
      title: `Day ${i}`,
      task: i === daysLeft ? `Final review for ${subject}` : `Study ${chapter}`,
      focus:
        difficulty === "Hard"
          ? "90 minutes + 30 minutes practice"
          : difficulty === "Medium"
          ? "60 minutes + 20 minutes review"
          : "45 minutes light review",
    });
  }*/

  res.json(plan);
});

// AI CHAT TUTOR
app.post("/api/ai/chat", protect, async (req, res) => {
  try{
    const { message } = req.body;
    /*if (!message){
      return res.status(400).json({ message: "Message is required"});
    }*/
    const completion = await openai.chat.completions.create ({
      model: "gpt-4.1-mini",
      messages:[
        {
          role: "system",
          content: "You are smart friendly AI tutor for students. Explain concepts step by step.",
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    res.json({
      reply: completion.choices[0].message.content,
    });
  }
  catch(error){
    console.error("AI chat error:", error.message);
    res.status(500).json({message: "AI chat failed",});
  }
  /*const { message } = req.body;

  if (!message) {
    return res.status(400).json({ message: "Message is required" });
  }

  const lower = message.toLowerCase();

  let reply;

  if (lower.includes("quiz")) {
    reply =
      "Great. I’ll quiz you. Question 1: Can you explain the main idea of this topic in your own words?";
  } else if (lower.includes("explain")) {
    reply =
      "Sure. I’ll explain it simply: start with the definition, then one example, then one practice problem. Tell me the exact topic and I’ll break it down step by step.";
  } else if (lower.includes("study plan")) {
    reply =
      "Here’s a simple plan: review notes for 25 minutes, solve 3 practice problems, summarize mistakes, then repeat tomorrow.";
  } else {
    reply =
      "Good question. To study this effectively, break it into: definition, example, practice problem, and summary. Send me the exact topic and I’ll guide you step by step.";
  }

  res.json({ reply });*/
});
module.exports = app;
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

// REAL AI STUDY PLANNER
app.post("/api/ai/study-plan", protect, async (req, res) => {
  try {
    const { subject, examDate, chapters, difficulty } = req.body;

    if (!subject || !examDate || !chapters) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const prompt = `
Create a personalized student study plan.

Subject: ${subject}
Exam Date: ${examDate}
Topics/Chapters: ${chapters}
Difficulty: ${difficulty}

Return:
- daily study breakdown
- focus duration
- practice tasks
- review tasks
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert academic study planner helping students prepare efficiently for exams.",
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
  } catch (error) {
    console.error("AI planner error:", error.message);

    res.status(500).json({
      message: "AI planner failed",
    });
  }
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
  
});
module.exports = app;
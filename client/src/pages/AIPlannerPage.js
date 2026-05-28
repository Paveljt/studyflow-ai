import { useState } from "react";
import API from "../services/api";

function AIPlannerPage() {
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [chapters, setChapters] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);

  const generatePlan = async (e) => {
    e.preventDefault();

    if (!subject || !examDate || !chapters) return;

    setLoading(true);

    try {
      const res = await API.post("/ai/study-plan", {
        subject,
        examDate,
        chapters,
        difficulty,
      });

      setPlan(res.data.plan);
    } catch (error) {
      alert("Failed to generate study plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>AI Study Planner</h1>
      <p className="page-subtitle">
        Generate a personalized study schedule based on your exam date and topics.
      </p>

      <form className="form-card ai-form" onSubmit={generatePlan}>
        <input
          type="text"
          placeholder="Subject, ex: Linear Algebra"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />

        <input
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
        />

        <input
          type="text"
          placeholder="Chapters separated by commas"
          value={chapters}
          onChange={(e) => setChapters(e.target.value)}
        />

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>

        <button type="submit">
          {loading ? "Generating..." : "Generate AI Plan"}
        </button>
      </form>

      {plan && (
        <div className="card ai-result">
          <span className="badge">AI Plan</span>

          <pre
            style={{
             marginTop: "20px",
             whiteSpace: "pre-wrap",
             lineHeight: "1.7",
            }}
            >
            {plan}
          </pre>
        </div>
      )}
    </div>
  );
}

export default AIPlannerPage;
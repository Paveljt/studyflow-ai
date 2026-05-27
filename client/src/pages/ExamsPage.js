import { useEffect, useState } from "react";
import API from "../services/api";

function ExamsPage() {
  const [exams, setExams] = useState([]);
  const [course, setCourse] = useState("");
  const [examName, setExamName] = useState("");
  const [examDate, setExamDate] = useState("");

  const loadExams = async () => {
    const res = await API.get("/exams");
    setExams(res.data);
  };

  useEffect(() => {
    loadExams();
  }, []);

  const addExam = async (e) => {
    e.preventDefault();
    if (!course || !examName || !examDate) return;

    await API.post("/exams", {
      course,
      examName,
      examDate,
    });

    setCourse("");
    setExamName("");
    setExamDate("");
    loadExams();
  };

  const deleteExam = async (id) => {
    await API.delete(`/exams/${id}`);
    loadExams();
  };

  return (
    <div>
      <h1>Exams</h1>

      <form className="form-card" onSubmit={addExam}>
        <input
          type="text"
          placeholder="Course"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
        />

        <input
          type="text"
          placeholder="Exam name"
          value={examName}
          onChange={(e) => setExamName(e.target.value)}
        />

        <input
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
        />

        <button type="submit">Add Exam</button>
      </form>

      <div className="list">
        {exams.map((exam) => (
          <div className="assignment-card" key={exam._id}>
            <div>
              <h3>{exam.examName}</h3>
              <p>{exam.course}</p>
              <small>Date: {exam.examDate}</small>
            </div>

            <button onClick={() => deleteExam(exam._id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ExamsPage;
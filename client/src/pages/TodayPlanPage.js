import { useEffect, useState } from "react";
import API from "../services/api";

function TodayPlanPage() {
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const [assignmentsRes, examsRes] = await Promise.all([
        API.get("/assignments"),
        API.get("/exams"),
      ]);

      setAssignments(assignmentsRes.data);
      setExams(examsRes.data);
    };

    loadData();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDaysLeft = (dateString) => {
    const targetDate = new Date(dateString);
    targetDate.setHours(0, 0, 0, 0);

    const diffTime = targetDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const urgentAssignments = assignments
    .filter((item) => !item.completed)
    .map((item) => ({
      id: `assignment-${item._id}`,
      type: "Assignment",
      title: item.title,
      course: item.course,
      date: item.dueDate,
      daysLeft: getDaysLeft(item.dueDate),
    }))
    .filter((item) => item.daysLeft >= 0 && item.daysLeft <= 7);

  const upcomingExams = exams
    .map((item) => ({
      id: `exam-${item._id}`,
      type: "Exam",
      title: item.examName,
      course: item.course,
      date: item.examDate,
      daysLeft: getDaysLeft(item.examDate),
    }))
    .filter((item) => item.daysLeft >= 0 && item.daysLeft <= 14);

  const todayPlan = [...urgentAssignments, ...upcomingExams].sort(
    (a, b) => a.daysLeft - b.daysLeft
  );

  const getMessage = (daysLeft) => {
    if (daysLeft === 0) return "Due today";
    if (daysLeft === 1) return "Due tomorrow";
    return `Due in ${daysLeft} days`;
  };

  return (
    <div>
      <h1>Today’s Plan</h1>
      <p className="page-subtitle">
        Your urgent assignments and upcoming exams are shown here automatically.
      </p>

      {todayPlan.length === 0 ? (
        <div className="card">
          <h2>No urgent tasks right now 🎉</h2>
          <p>Add assignments or exams to generate your daily plan.</p>
        </div>
      ) : (
        <div className="list">
          {todayPlan.map((task) => (
            <div className="assignment-card" key={task.id}>
              <div>
                <span className="badge">{task.type}</span>
                <h3>{task.title}</h3>
                <p>{task.course}</p>
                <small>
                  {task.date} — {getMessage(task.daysLeft)}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TodayPlanPage;
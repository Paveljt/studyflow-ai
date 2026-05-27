import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import API from "../services/api";

function DashboardPage() {
  const [backendStatus, setBackendStatus] = useState("Checking backend...");
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const healthRes = await API.get("/health");
        setBackendStatus(healthRes.data.message);

        const [coursesRes, assignmentsRes, examsRes] = await Promise.all([
          API.get("/courses"),
          API.get("/assignments"),
          API.get("/exams"),
        ]);

        setCourses(coursesRes.data);
        setAssignments(assignmentsRes.data);
        setExams(examsRes.data);
      } catch (error) {
        setBackendStatus("Backend not connected");
      }
    };

    loadData();
  }, []);

  const completedAssignments = assignments.filter((item) => item.completed).length;
  const pendingAssignments = assignments.length - completedAssignments;

  const data = [
    { name: "Courses", total: courses.length },
    { name: "Assignments", total: assignments.length },
    { name: "Exams", total: exams.length },
    { name: "Done", total: completedAssignments },
  ];

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="backend-status">
        Backend Status: {backendStatus}
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h3>Total Courses</h3>
          <p className="big-number">{courses.length}</p>
        </div>

        <div className="card">
          <h3>Assignments</h3>
          <p className="big-number">{assignments.length}</p>
        </div>

        <div className="card">
          <h3>Pending Tasks</h3>
          <p className="big-number">{pendingAssignments}</p>
        </div>

        <div className="card">
          <h3>Upcoming Exams</h3>
          <p className="big-number">{exams.length}</p>
        </div>
      </div>

      <div className="card chart-card">
        <h2>Academic Overview</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="total" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h2>Upcoming Assignments</h2>

        {assignments.length === 0 ? (
          <p>No assignments yet.</p>
        ) : (
          <div className="list">
            {assignments.slice(0, 5).map((item) => (
              <div className="mini-row" key={item._id}>
                <strong>{item.title}</strong>
                <span>{item.course}</span>
                <small>{item.dueDate}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;
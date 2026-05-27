import { useEffect, useState } from "react";
import API from "../services/api";

function AssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [dueDate, setDueDate] = useState("");

  const loadAssignments = async () => {
    const res = await API.get("/assignments");
    setAssignments(res.data);
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  const addAssignment = async (e) => {
    e.preventDefault();
    if (!title || !course || !dueDate) return;

    await API.post("/assignments", {
      title,
      course,
      dueDate,
    });

    setTitle("");
    setCourse("");
    setDueDate("");
    loadAssignments();
  };

  const toggleComplete = async (id) => {
    await API.patch(`/assignments/${id}/toggle`);
    loadAssignments();
  };

  const deleteAssignment = async (id) => {
    await API.delete(`/assignments/${id}`);
    loadAssignments();
  };

  return (
    <div>
      <h1>Assignments</h1>

      <form className="form-card" onSubmit={addAssignment}>
        <input
          type="text"
          placeholder="Assignment title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="text"
          placeholder="Course name"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
        />

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <button type="submit">Add Assignment</button>
      </form>

      <div className="list">
        {assignments.map((item) => (
          <div className="assignment-card" key={item._id}>
            <div>
              <h3 className={item.completed ? "done" : ""}>{item.title}</h3>
              <p>{item.course}</p>
              <small>Due: {item.dueDate}</small>
            </div>

            <div className="actions">
              <button onClick={() => toggleComplete(item._id)}>
                {item.completed ? "Undo" : "Done"}
              </button>
              <button onClick={() => deleteAssignment(item._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AssignmentsPage;
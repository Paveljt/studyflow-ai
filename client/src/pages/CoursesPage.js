import { useEffect, useState } from "react";
import API from "../services/api";

function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [courseName, setCourseName] = useState("");
  const [professor, setProfessor] = useState("");
  const [credits, setCredits] = useState("");

  const loadCourses = async () => {
    const res = await API.get("/courses");
    setCourses(res.data);
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const addCourse = async (e) => {
    e.preventDefault();
    if (!courseName || !professor || !credits) return;

    await API.post("/courses", {
      courseName,
      professor,
      credits,
    });

    setCourseName("");
    setProfessor("");
    setCredits("");
    loadCourses();
  };

  const deleteCourse = async (_id) => {
    await API.delete(`/courses/${_id}`);
    loadCourses();
  };

  return (
    <div>
      <h1>Courses</h1>

      <form className="form-card" onSubmit={addCourse}>
        <input
          type="text"
          placeholder="Course name"
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Professor"
          value={professor}
          onChange={(e) => setProfessor(e.target.value)}
        />

        <input
          type="number"
          placeholder="Credits"
          value={credits}
          onChange={(e) => setCredits(e.target.value)}
        />

        <button type="submit">Add Course</button>
      </form>

      <div className="list">
        {courses.map((course) => (
          <div className="assignment-card" key={course._id}>
            <div>
              <h3>{course.courseName}</h3>
              <p>Professor: {course.professor}</p>
              <small>{course.credits} credits</small>
            </div>

            <button onClick={() => deleteCourse(course._id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CoursesPage;
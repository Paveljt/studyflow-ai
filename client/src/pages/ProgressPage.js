import { useEffect, useState } from "react";
import API from "../services/api";

function ProgressPage() {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    const loadSessions = async () => {
      const res = await API.get("/study-sessions");
      setSessions(res.data);
    };

    loadSessions();
  }, []);

  const today = new Date();

  const days = Array.from({ length: 35 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (34 - index));

    const dateKey = date.toISOString().split("T")[0];
    const sessionForDay = sessions.find((item) => item.date === dateKey);
    const minutes = sessionForDay ? sessionForDay.minutes : 0;

    return {
      id: dateKey,
      date: dateKey,
      minutes,
      sessions: sessionForDay ? sessionForDay.sessions : 0,
    };
  });

  const getLevelClass = (minutes) => {
    if (minutes === 0) return "heat-0";
    if (minutes < 25) return "heat-1";
    if (minutes < 50) return "heat-2";
    if (minutes < 100) return "heat-3";
    return "heat-4";
  };

  const totalMinutes = sessions.reduce((sum, item) => sum + item.minutes, 0);
  const totalSessions = sessions.reduce((sum, item) => sum + item.sessions, 0);

  return (
    <div>
      <h1>Progress Heatmap</h1>
      <p className="page-subtitle">
        Real study activity from your completed focus sessions.
      </p>

      <div className="dashboard-grid">
        <div className="card">
          <h3>Total Study Time</h3>
          <p className="big-number">{totalMinutes}m</p>
        </div>

        <div className="card">
          <h3>Focus Sessions</h3>
          <p className="big-number">{totalSessions}</p>
        </div>
      </div>

      <div className="card">
        <div className="heatmap">
          {days.map((day) => (
            <div
              key={day.id}
              className={`heat-box ${getLevelClass(day.minutes)}`}
              title={`${day.date}: ${day.minutes} minutes, ${day.sessions} sessions`}
            ></div>
          ))}
        </div>

        <div className="heatmap-legend">
          <span>Less</span>
          <div className="heat-box heat-0"></div>
          <div className="heat-box heat-1"></div>
          <div className="heat-box heat-2"></div>
          <div className="heat-box heat-3"></div>
          <div className="heat-box heat-4"></div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

export default ProgressPage;
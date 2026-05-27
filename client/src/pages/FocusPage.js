import { useEffect, useState } from "react";
import API from "../services/api";

function FocusPage() {
  //const [seconds, setSeconds] = useState(25 * 60);
  const [seconds, setSeconds] = useState(10);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionSaved, setSessionSaved] = useState(false);

  const saveStudySession = async () => {
    await API.post("/study-sessions");
    setSessionSaved(true);
  };

  useEffect(() => {
    let timer;

    if (isRunning && seconds > 0) {
      timer = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
    }

    if (seconds === 0 && !sessionSaved) {
      setIsRunning(false);
      saveStudySession();
    }

    return () => clearInterval(timer);
  }, [isRunning, seconds, sessionSaved]);

  const formatTime = () => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSeconds(25 * 60);
    setSessionSaved(false);
  };

  return (
    <div>
      <h1>Focus Timer</h1>

      <div className="timer-card">
        <h2>{formatTime()}</h2>

        {sessionSaved && (
          <p className="success-message">Focus session saved! Great work.</p>
        )}

        <div className="timer-buttons">
          <button onClick={() => setIsRunning(true)}>Start</button>
          <button onClick={() => setIsRunning(false)}>Pause</button>
          <button onClick={resetTimer}>Reset</button>
        </div>
      </div>
    </div>
  );
}

export default FocusPage;
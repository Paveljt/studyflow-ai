import { useState } from "react";

function StudyPlanPage() {
  const [topic, setTopic] = useState("");
  const [days, setDays] = useState("");
  const [plan, setPlan] = useState([]);

  const generatePlan = (e) => {
    e.preventDefault();

    if (!topic || !days) return;

    const totalDays = Number(days);
    const newPlan = [];

    for (let i = 1; i <= totalDays; i++) {
      newPlan.push({
        day: i,
        task: `Study ${topic} - Part ${i}`,
        time: i === totalDays ? "Final review" : "45 minutes",
      });
    }

    setPlan(newPlan);
    setTopic("");
    setDays("");
  };

  return (
    <div>
      <h1>Study Plan</h1>

      <form className="form-card" onSubmit={generatePlan}>
        <input
          type="text"
          placeholder="Topic or exam name"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />

        <input
          type="number"
          placeholder="Number of days"
          value={days}
          onChange={(e) => setDays(e.target.value)}
        />

        <button type="submit">Generate Plan</button>
      </form>

      <div className="list">
        {plan.map((item) => (
          <div className="assignment-card" key={item.day}>
            <div>
              <h3>Day {item.day}</h3>
              <p>{item.task}</p>
              <small>{item.time}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StudyPlanPage;
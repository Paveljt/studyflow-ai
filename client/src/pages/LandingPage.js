import { Link } from "react-router-dom";

function LandingPage() {
  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <h2>StudyFlow AI</h2>

        <div>
          <Link to="/login">Login</Link>
          <Link className="landing-btn" to="/register">
            Get Started
          </Link>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-text">
          <span className="hero-badge">AI-powered student planner</span>

          <h1>Organize your academic life with less stress.</h1>

          <p>
            Track courses, assignments, exams, focus sessions, and generate smart
            study plans with StudyFlow AI.
          </p>

          <div className="hero-actions">
            <Link className="primary-btn" to="/register">
              Start Free
            </Link>
            <Link className="secondary-btn" to="/login">
              Login
            </Link>
          </div>
        </div>

        <div className="hero-card">
          <h3>Today’s Plan</h3>

          <div className="preview-item">
            <strong>Calculus Homework</strong>
            <span>Due tomorrow</span>
          </div>

          <div className="preview-item">
            <strong>Circuits Exam Review</strong>
            <span>60 min focus block</span>
          </div>

          <div className="preview-item">
            <strong>AI Study Plan</strong>
            <span>Generated for 7 days</span>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="feature-card">
          <h3>Smart Planning</h3>
          <p>Generate personalized study plans based on topics and deadlines.</p>
        </div>

        <div className="feature-card">
          <h3>Focus Timer</h3>
          <p>Use Pomodoro sessions and save your study progress automatically.</p>
        </div>

        <div className="feature-card">
          <h3>Progress Heatmap</h3>
          <p>Visualize consistency and build better study habits over time.</p>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
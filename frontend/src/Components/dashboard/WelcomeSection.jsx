
import { Plus } from "lucide-react";

function WelcomeSection({ userName, onCreateProject }) {
  return (
    <section className="welcome-row">
      <div>
        <div className="eyebrow">
          <span className="live-dot" />
          YOUR WORKSPACE AT A GLANCE
        </div>

        <h1>
          Welcome back, {userName || "there"}
          <span> ✦</span>
        </h1>

        <p>
          Here's what's happening with your projects today.
        </p>
      </div>

      <button className="primary-btn" onClick={onCreateProject}>
        <Plus size={17} />
        Create project
      </button>
    </section>
  );
}

export default WelcomeSection;


import {
  ArrowUpRight,
  ChevronRight,
  Code2,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";

function QuickStart({ onCreateProject, onOpenEditor, onNotify }) {
  return (
    <section className="panel quick-panel">
      <div className="panel-heading">
        <div>
          <h2>Quick start</h2>
          <p>Jump back into the flow.</p>
        </div>

        <Sparkles size={18} className="sparkle" />
      </div>

      <button className="quick-action" onClick={onCreateProject}>
        <span className="quick-icon purple-bg">
          <Plus size={18} />
        </span>

        <span>
          <strong>Start a new project</strong>
          <small>Set up a fresh workspace</small>
        </span>

        <ChevronRight size={17} />
      </button>

      <button
        type="button"
        className="quick-action"
        onClick={onOpenEditor}
      >
        <span className="quick-icon blue-bg">
          <Code2 size={18} />
        </span>

        <span>
          <strong>Open code editor</strong>
          <small>Continue where you left off</small>
        </span>

        <ChevronRight size={17} />
      </button>

      <button
        className="quick-action"
        onClick={() => onNotify("Invite link copied (demo).")}
      >
        <span className="quick-icon green-bg">
          <Users size={18} />
        </span>

        <span>
          <strong>Invite teammates</strong>
          <small>Build something together</small>
        </span>

        <ChevronRight size={17} />
      </button>

      <div className="upgrade-card">
        <div className="upgrade-glow">
          <Sparkles size={17} />
        </div>

        <strong>Make room for big ideas.</strong>

        <p>
          Unlock more projects and advanced collaboration tools.
        </p>

        <button onClick={() => onNotify("Plan options coming soon.")}>
          Explore plans
          <ArrowUpRight size={14} />
        </button>
      </div>
    </section>
  );
}

export default QuickStart;


import {
  Activity,
  FolderKanban,
  Users,
  Zap,
} from "lucide-react";

import StatCard from "./StatCard.jsx";

function StatsGrid({ projects }) {
  const activeProjects = projects.filter(
    (project) =>
      !["Completed", "Archived"].includes(project.status)
  ).length;

  const teamMembers = new Set(
    projects.flatMap((project) => project.members || [])
  ).size;

  const tasksCompleted = projects.reduce(
    (total, project) =>
      total + (Number(project.tasksCompleted) || 0),
    0
  );

  return (
    <section className="stats-grid">
      <StatCard
        icon={<FolderKanban size={18} />}
        label="Total projects"
        value={String(projects.length)}
        change="In your workspace"
        trend="neutral"
        tint="purple"
      />

      <StatCard
        icon={<Activity size={18} />}
        label="Active projects"
        value={String(activeProjects)}
        change="Currently in progress"
        trend="neutral"
        tint="blue"
      />

      <StatCard
        icon={<Users size={18} />}
        label="Team members"
        value={String(teamMembers)}
        change="Across your projects"
        trend="neutral"
        tint="green"
      />

      <StatCard
        icon={<Zap size={18} />}
        label="Tasks completed"
        value={String(tasksCompleted)}
        change="From project records"
        trend="neutral"
        tint="orange"
      />
    </section>
  );
}

export default StatsGrid;

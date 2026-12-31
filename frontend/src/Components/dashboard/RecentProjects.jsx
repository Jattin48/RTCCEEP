
import {
  ChevronRight,
  Clock3,
  Code2,
  MoreHorizontal,
} from "lucide-react";

import Avatar from "../common/Avatar.jsx";

// =========================================
// RECENT PROJECTS COMPONENT
// =========================================

function RecentProjects({
  filteredProjects,
  projects,
  query,
  onSetActive,
  onNotify,
  onCreateProject,
}) {
  return (
    <section className="panel projects-panel">
      <div className="panel-heading">
        <div>
          <h2>Recent projects</h2>
          <p>Keep track of what your team is building.</p>
        </div>

        <button
          className="text-btn"
          onClick={() => onSetActive("My Projects")}
        >
          View all
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Project List */}

      <div className="project-list">
        {filteredProjects.length ? (
          filteredProjects.map((project) => (
            <article
              className="project-card"
              key={project.id || project.name}
            >
              <div className={`project-icon ${project.color}`}>
                <Code2 size={19} />
              </div>

              <div className="project-main">
                <div className="project-title-row">
                  <h3>{project.name}</h3>

                  <span
                    className={`status status-${project.status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {project.status}
                  </span>
                </div>

                <p>{project.description}</p>

                <div className="progress-meta">
                  <span>Progress</span>
                  <strong>{project.progress}%</strong>
                </div>

                <div className="progress-track">
                  <span
                    style={{
                      width: `${project.progress}%`,
                    }}
                  />
                </div>
              </div>

              <div className="project-side">
                <div className="avatar-stack">
                  {(project.members || []).map((member, index) => (
                    <Avatar
                      key={member}
                      label={member}
                      color={
                        ["violet", "cyan", "orange"][index % 3]
                      }
                      small
                    />
                  ))}
                </div>

                <span>
                  <Clock3 size={13} />

                  {project.updatedAt
                    ? new Date(
                        project.updatedAt
                      ).toLocaleDateString()
                    : "Recently created"}
                </span>

                <button
                  className="icon-btn more-project"
                  onClick={() =>
                    onNotify(`${project.name} options`)
                  }
                  aria-label="Project options"
                >
                  <MoreHorizontal size={18} />
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            {projects.length ? (
              `No projects match “${query}”.`
            ) : (
              <>
                No projects yet. Create your first project to get
                started.

                <button
                  className="text-btn"
                  onClick={onCreateProject}
                >
                  Create project
                  <ChevronRight size={15} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default RecentProjects;

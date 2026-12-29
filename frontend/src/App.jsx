
import { useMemo, useState } from "react";
import { useAuth } from "./auth/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Code2,
  Command,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Play,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";

// =====================================================
// STORAGE CONFIGURATION
// =====================================================

const PROJECTS_STORAGE_PREFIX = "shnoor_projects_";
const ACTIVITIES_STORAGE_PREFIX = "shnoor_activities_";

// =====================================================
// HELPER FUNCTIONS
// =====================================================

// Generate a unique storage key for each user.
function getStorageKey(prefix, user) {
  return `${prefix}${user?.email || "guest"}`;
}

// Read and validate stored array data from localStorage.
function readStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");

    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

// Generate user initials for avatar components.
function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "U"
  );
}

// =====================================================
// REUSABLE AVATAR COMPONENT
// =====================================================

function Avatar({ label, color = "violet", small = false }) {
  return (
    <span className={`avatar ${color} ${small ? "avatar-small" : ""}`}>
      {label}
    </span>
  );
}

// =====================================================
// MAIN DASHBOARD COMPONENT
// =====================================================

function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // ---------------------------------------------------
  // STATE MANAGEMENT
  // ---------------------------------------------------

  const [active, setActive] = useState("Overview");

  const [projects, setProjects] = useState(() =>
    readStoredArray(getStorageKey(PROJECTS_STORAGE_PREFIX, user))
  );

  const [activities] = useState(() =>
    readStoredArray(getStorageKey(ACTIVITIES_STORAGE_PREFIX, user))
  );

  const [query, setQuery] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [toast, setToast] = useState("");

  // ---------------------------------------------------
  // PROJECT SEARCH
  // ---------------------------------------------------

  const filteredProjects = useMemo(() => {
    return projects.filter((project) =>
      `${project.name} ${project.description} ${project.status}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [projects, query]);

  // ---------------------------------------------------
  // NOTIFICATION / TOAST
  // ---------------------------------------------------

  function notify(message) {
    setToast(message);

    window.setTimeout(() => {
      setToast("");
    }, 2600);
  }

  // ---------------------------------------------------
  // CREATE PROJECT
  // ---------------------------------------------------

  function createProject(event) {
    event.preventDefault();

    if (!projectName.trim()) return;

    setProjects((currentProjects) => {
      const project = {
        id: crypto.randomUUID(),
        name: projectName.trim(),
        description: projectDescription.trim(),
        status: "Planning",
        progress: 0,
        members: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        color: "violet",
      };

      const nextProjects = [project, ...currentProjects];

      localStorage.setItem(
        getStorageKey(PROJECTS_STORAGE_PREFIX, user),
        JSON.stringify(nextProjects)
      );

      return nextProjects;
    });

    setProjectName("");
    setProjectDescription("");
    setShowCreate(false);

    notify("Your project workspace has been created.");
  }

  // ---------------------------------------------------
  // SIDEBAR NAVIGATION ITEMS
  // ---------------------------------------------------

  const navItems = [
    {
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      label: "My Projects",
      icon: FolderKanban,
      count: projects.length,
    },
    {
      label: "Team",
      icon: Users,
    },
    {
      label: "Activity",
      icon: Activity,
    },
  ];

  // ===================================================
  // DASHBOARD UI
  // ===================================================

  return (
    <div className="app-shell">
      {/* ============================================= */}
      {/* SIDEBAR */}
      {/* ============================================= */}

      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        {/* Brand */}

        <div className="brand">
          <div className="brand-mark">
            <Code2 size={21} strokeWidth={2.5} />
          </div>

          <span>SHNOOR</span>
          <span className="brand-beta">BETA</span>

          <button
            className="icon-btn close-mobile"
            onClick={() => setMobileNav(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Workspace Switcher */}

        <button
          className="workspace-switch"
          onClick={() => notify("Workspace switcher coming soon.")}
        >
          <span className="workspace-icon">S</span>

          <span className="workspace-copy">
            <strong>
              {user?.name
                ? `${user.name}'s Workspace`
                : "My Workspace"}
            </strong>

            <small>Personal workspace</small>
          </span>

          <ChevronDown size={16} className="muted-icon" />
        </button>

        {/* Main Navigation */}

        <div className="nav-label">WORKSPACE</div>

        <nav className="side-nav">
          {navItems.map(({ label, icon: Icon, count }) => (
            <button
              key={label}
              className={`nav-link ${active === label ? "active" : ""}`}
              onClick={() => {
                setActive(label);
                setMobileNav(false);
              }}
            >
              <Icon size={18} />

              <span>{label}</span>

              {count !== undefined && <em>{count}</em>}
            </button>
          ))}
        </nav>

        {/* Project Shortcuts */}

        <div className="nav-label projects-label">
          YOUR PROJECTS

          <button
            onClick={() => setShowCreate(true)}
            aria-label="Add project"
          >
            <Plus size={15} />
          </button>
        </div>

        <div className="project-shortcuts">
          {projects.slice(0, 3).map((project) => (
            <button
              key={project.id}
              onClick={() => notify(`${project.name} selected`)}
            >
              <span
                className={`project-dot ${project.color || "violet"}`}
              />

              {project.name}
            </button>
          ))}

          {!projects.length && (
            <p className="empty-shortcuts">
              Your projects will appear here.
            </p>
          )}
        </div>

        {/* Sidebar Bottom */}

        <div className="sidebar-bottom">
          <button
            className="nav-link"
            onClick={() => notify("Help center coming soon.")}
          >
            <CircleHelp size={18} />
            Help & Support
          </button>

          <button
            className="nav-link"
            onClick={() => notify("Settings coming soon.")}
          >
            <Settings size={18} />
            Settings
          </button>

          {/* User Profile */}

          <div className="profile">
            <Avatar
              label={getInitials(user?.name)}
              color="violet"
            />

            <span className="profile-copy">
              <strong>{user?.name || "Your profile"}</strong>
              <small>{user?.email || ""}</small>
            </span>

            <button
              className="icon-btn"
              onClick={() => {
                logout();
                navigate("/login", { replace: true });
              }}
              aria-label="Log out"
            >
              <MoreHorizontal size={19} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Overlay */}

      {mobileNav && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileNav(false)}
          aria-label="Close navigation"
        />
      )}

      {/* ============================================= */}
      {/* MAIN CONTENT AREA */}
      {/* ============================================= */}

      <main className="main-area">
        {/* =========================================== */}
        {/* TOPBAR */}
        {/* =========================================== */}

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-menu"
              onClick={() => setMobileNav(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <div className="breadcrumb">
              Workspace

              <ChevronRight size={14} />

              <strong>{active}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            {/* Search */}

            <label className="search-box">
              <Search size={17} />

              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search anything..."
              />

              <kbd>
                <Command size={11} /> K
              </kbd>
            </label>

            {/* Notifications */}

            <div className="notification-wrap">
              <button
                className="icon-btn notification-btn"
                onClick={() => setShowNotifications((value) => !value)}
                aria-label="Notifications"
              >
                <Bell size={19} />
                <i />
              </button>

              {showNotifications && (
                <div className="notification-popover">
                  <strong>Notifications</strong>

                  {activities.length ? (
                    activities.slice(0, 3).map((item, index) => (
                      <p key={item.id || index}>
                        <span
                          className={`notification-dot ${
                            index ? "purple" : ""
                          }`}
                        />

                        {item.name} {item.action} {item.target}
                      </p>
                    ))
                  ) : (
                    <p>No notifications yet.</p>
                  )}

                  <button onClick={() => setShowNotifications(false)}>
                    Close
                  </button>
                </div>
              )}
            </div>

            <Avatar
              label={getInitials(user?.name)}
              color="violet"
            />
          </div>
        </header>

        {/* =========================================== */}
        {/* DASHBOARD CONTENT */}
        {/* =========================================== */}

        <div className="content">
          {/* Welcome Section */}

          <section className="welcome-row">
            <div>
              <div className="eyebrow">
                <span className="live-dot" />
                YOUR WORKSPACE AT A GLANCE
              </div>

              <h1>
                Welcome back, {user?.name?.split(" ")[0] || "there"}
                <span> ✦</span>
              </h1>

              <p>
                Here's what's happening with your projects today.
              </p>
            </div>

            <button
              className="primary-btn"
              onClick={() => setShowCreate(true)}
            >
              <Plus size={17} />
              Create project
            </button>
          </section>

          {/* ========================================= */}
          {/* STATISTICS */}
          {/* ========================================= */}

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
              value={String(
                projects.filter(
                  (project) =>
                    !["Completed", "Archived"].includes(project.status)
                ).length
              )}
              change="Currently in progress"
              trend="neutral"
              tint="blue"
            />

            <StatCard
              icon={<Users size={18} />}
              label="Team members"
              value={String(
                new Set(
                  projects.flatMap((project) => project.members || [])
                ).size
              )}
              change="Across your projects"
              trend="neutral"
              tint="green"
            />

            <StatCard
              icon={<Zap size={18} />}
              label="Tasks completed"
              value={String(
                projects.reduce(
                  (total, project) =>
                    total + (Number(project.tasksCompleted) || 0),
                  0
                )
              )}
              change="From project records"
              trend="neutral"
              tint="orange"
            />
          </section>

          {/* ========================================= */}
          {/* PROJECTS AND QUICK START */}
          {/* ========================================= */}

          <div className="section-grid">
            {/* Recent Projects */}

            <section className="panel projects-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent projects</h2>
                  <p>
                    Keep track of what your team is building.
                  </p>
                </div>

                <button
                  className="text-btn"
                  onClick={() => setActive("My Projects")}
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
                            notify(`${project.name} options`)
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
                          onClick={() => setShowCreate(true)}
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

            {/* Quick Start */}

            <section className="panel quick-panel">
              <div className="panel-heading">
                <div>
                  <h2>Quick start</h2>
                  <p>Jump back into the flow.</p>
                </div>

                <Sparkles size={18} className="sparkle" />
              </div>

              {/* Create New Project */}

              <button
                className="quick-action"
                onClick={() => setShowCreate(true)}
              >
                <span className="quick-icon purple-bg">
                  <Plus size={18} />
                </span>

                <span>
                  <strong>Start a new project</strong>
                  <small>Set up a fresh workspace</small>
                </span>

                <ChevronRight size={17} />
              </button>

              {/* Open Code Editor */}

              <button
                type="button"
                className="quick-action"
                onClick={() => navigate("/editor")}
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

              {/* Invite Teammates */}

              <button
                className="quick-action"
                onClick={() =>
                  notify("Invite link copied (demo).")
                }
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

              {/* Upgrade Card */}

              <div className="upgrade-card">
                <div className="upgrade-glow">
                  <Sparkles size={17} />
                </div>

                <strong>Make room for big ideas.</strong>

                <p>
                  Unlock more projects and advanced collaboration tools.
                </p>

                <button
                  onClick={() => notify("Plan options coming soon.")}
                >
                  Explore plans
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </section>
          </div>

          {/* ========================================= */}
          {/* TEAM ACTIVITY */}
          {/* ========================================= */}

          <section className="panel activity-panel">
            <div className="panel-heading">
              <div>
                <h2>Team activity</h2>
                <p>Latest updates from your workspace.</p>
              </div>

              <button
                className="text-btn"
                onClick={() => setActive("Activity")}
              >
                See all activity
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="activity-list">
              {activities.length ? (
                activities.map((item, index) => (
                  <div
                    className="activity-item"
                    key={item.id || index}
                  >
                    <Avatar
                      label={
                        item.initials || getInitials(item.name)
                      }
                      color={item.color || "violet"}
                    />

                    <div className="activity-copy">
                      <p>
                        <strong>{item.name}</strong> {item.action}{" "}
                        <b>{item.target}</b>
                      </p>

                      <span>
                        {item.time ||
                          (item.createdAt
                            ? new Date(
                                item.createdAt
                              ).toLocaleString()
                            : "")}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  No activity yet. Your workspace updates will appear
                  here.
                </div>
              )}
            </div>
          </section>

          {/* ========================================= */}
          {/* FOOTER */}
          {/* ========================================= */}

          <footer className="footer">
            <span>
              © 2026 SHNOOR. Built for teams that build.
            </span>

            <span>
              <span className="footer-status" />
              All systems operational
            </span>
          </footer>
        </div>
      </main>

      {/* ============================================= */}
      {/* CREATE PROJECT MODAL */}
      {/* ============================================= */}

      {showCreate && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowCreate(false);
            }
          }}
        >
          <form className="modal" onSubmit={createProject}>
            {/* Modal Header */}

            <div className="modal-head">
              <div>
                <span className="modal-icon">
                  <FolderKanban size={19} />
                </span>

                <h2>Create a project</h2>

                <p>Give your next great idea a home.</p>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowCreate(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            {/* Project Name */}

            <label className="field-label">
              Project name

              <input
                autoFocus
                value={projectName}
                onChange={(event) =>
                  setProjectName(event.target.value)
                }
                placeholder="e.g. Website redesign"
                required
              />
            </label>

            {/* Project Description */}

            <label className="field-label">
              Description <span>Optional</span>

              <textarea
                value={projectDescription}
                onChange={(event) =>
                  setProjectDescription(event.target.value)
                }
                placeholder="What are you building?"
                rows="3"
              />
            </label>

            {/* Modal Actions */}

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </button>

              <button className="primary-btn" type="submit">
                <Plus size={16} />
                Create project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================= */}
      {/* TOAST NOTIFICATION */}
      {/* ============================================= */}

      {toast && (
        <div className="toast">
          <span>
            <Check size={15} />
          </span>

          {toast}
        </div>
      )}
    </div>
  );
}

// =====================================================
// REUSABLE STATISTICS CARD COMPONENT
// =====================================================

function StatCard({
  icon,
  label,
  value,
  change,
  trend,
  tint,
}) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className={`stat-icon ${tint}`}>
          {icon}
        </span>

        <button
          className="icon-btn stat-more"
          aria-label={`${label} options`}
        >
          <MoreHorizontal size={18} />
        </button>
      </div>

      <div className="stat-value">{value}</div>

      <div className="stat-bottom">
        <span>{label}</span>

        <small className={trend === "up" ? "positive" : ""}>
          {trend === "up" && <ArrowUpRight size={13} />}
          {change}
        </small>
      </div>
    </article>
  );
}

// =====================================================
// EXPORT
// =====================================================

export default App;

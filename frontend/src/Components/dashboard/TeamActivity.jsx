import { ChevronRight } from "lucide-react";
import Avatar from "../common/Avatar.jsx";

function TeamActivity({ activities, onSetActive, getInitials }) {
  return (
    <section className="panel activity-panel">
      <div className="panel-heading">
        <div>
          <h2>Team activity</h2>
          <p>Latest updates from your workspace.</p>
        </div>

        <button
          className="text-btn"
          onClick={() => onSetActive("Activity")}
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
                label={item.initials || getInitials(item.name)}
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
                      ? new Date(item.createdAt).toLocaleString()
                      : "")}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            No activity yet. Your workspace updates will appear here.
          </div>
        )}
      </div>
    </section>
  );
}

export default TeamActivity;

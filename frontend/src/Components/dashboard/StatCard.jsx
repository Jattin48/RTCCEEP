
import { ArrowUpRight, MoreHorizontal } from "lucide-react";

function StatCard({ icon, label, value, change, trend, tint }) {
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

export default StatCard;

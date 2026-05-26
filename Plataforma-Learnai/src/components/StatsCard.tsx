import "../styles/statscard.css";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  trend?: number;
  color?: "primary" | "secondary" | "success" | "warning";
}

const StatsCard = ({
  title,
  value,
  icon,
  trend,
  color = "primary",
}: StatsCardProps) => {
  return (
    <div className={`stats-card stats-card-${color}`}>
      <div className="stats-header">
        <span className="stats-icon">{icon}</span>
        <h4>{title}</h4>
      </div>

      <div className="stats-value">{value}</div>

      {trend !== undefined && (
        <div className={`stats-trend ${trend >= 0 ? "positive" : "negative"}`}>
          {trend >= 0 ? "📈" : "📉"} {Math.abs(trend)}% vs semana passada
        </div>
      )}
    </div>
  );
};

export default StatsCard;

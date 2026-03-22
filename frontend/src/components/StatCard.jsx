export const StatCard = ({
  label,
  value,
  detail,
  tone = "default",
  className = "",
  style
}) => {
  return (
    <section className={`stat-card stat-card-${tone} ${className}`.trim()} style={style}>
      <p>{label}</p>
      <h3>{value}</h3>
      <span>{detail}</span>
    </section>
  );
};

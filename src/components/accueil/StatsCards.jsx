import { Link } from "react-router-dom";

// composant pour afficher les cartes de statistiques

export default function StatsCards() {
  const stats = [
    { color: "#ff7a00", title: "Tâches du jour", subtitle: "À faire aujourd’hui", filter: "today" },
    { color: "#d94b3d", title: "En retard", subtitle: "Tâches en retard", filter: "overdue" },
    { color: "#7bbf3a", title: "À venir", subtitle: "Prochaines tâches", filter: "upcoming" },
    { color: "#e8c48f", title: "Statistiques", subtitle: "Voir le résumé" },
  ];

  return (
    <div className="stats-grid">
      {stats.map((s, i) => (
        s.filter ? (
          <Link
            key={i}
            to={`/tasks?filter=${s.filter}`}
            className="stat-card"
            style={{ backgroundColor: s.color }}
          >
            <h2>{s.title}</h2>
            <p>{s.subtitle}</p>
          </Link>
        ) : (
          <div key={i} className="stat-card" style={{ backgroundColor: s.color }}>
            <h2>{s.title}</h2>
            <p>{s.subtitle}</p>
          </div>
        )
      ))}
    </div>
  );
}

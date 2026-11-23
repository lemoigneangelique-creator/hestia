// composant pour afficher les cartes de statistiques

export default function StatsCards() {
  const stats = [
    { color: "#ff7a00", title: "5 Tâches du jour", subtitle: "À faire aujourd’hui" },
    { color: "#d94b3d", title: "2 En retard", subtitle: "Tâches en retard" },
    { color: "#7bbf3a", title: "8 À venir", subtitle: "Prochaines tâches" },
    { color: "#e8c48f", title: "Statistiques", subtitle: "Voir le résumé" },
  ];

  return (
    <div className="stats-grid">
      {stats.map((s, i) => (
        <div key={i} className="stat-card" style={{ backgroundColor: s.color }}>
          <h2>{s.title}</h2>
          <p>{s.subtitle}</p>
        </div>
      ))}
    </div>
  );
}

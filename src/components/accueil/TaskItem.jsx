// composant pour afficher un élément de tâche

export default function TaskItem({ icon, title, category, freq, time, reminder, updatedAt, done }) {
  return (
    <div className={`task-item ${done ? "done" : ""}`}>
      <span className="icon">{icon}</span>
      <div className="info">
        <strong>{title}</strong>
        <p>{category} • {freq || time}</p>
        {reminder && <small>Rappel à {reminder}</small>}
        {updatedAt && <small>Dernière mise à jour : {updatedAt}</small>}
      </div>
      {done ? <span>✔️</span> : <span>⏰</span>}
    </div>
  );
}

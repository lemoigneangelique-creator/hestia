import { Link } from "react-router-dom";

// composant de bas de page pour la navigation
export default function BottomNav() {
  const navItems = [
    { icon: "🏠", label: "Accueil", to: "/" },
    { icon: "📝", label: "Tâches", to: "/tasks" },
    { icon: "➕", label: "Ajouter une tâche", to: "/NouvelleTache" },
    { icon: "📜", label: "Historique", to: "/history" },
    { icon: "👤", label: "Profil", to: "/profile" },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const content = (
          <>
            <span>{item.icon}</span>
            <p>{item.label}</p>
          </>
        );

        return item.to ? (
          <Link key={item.label} to={item.to} className="nav-item">
            {content}
          </Link>
        ) : (
          <div key={item.label} className="nav-item">
            {content}
          </div>
        );
      })}
    </nav>
  );
}

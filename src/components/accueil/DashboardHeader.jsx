import { FaHome } from "react-icons/fa";

// composant d'en-tête pour le tableau de bord
export default function DashboardHeader() {
  const today = new Date();
  const formattedDate = today.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).replace(/^(\w)/, (match) => match.toUpperCase());

  return (
    <header className="header">
      <div className="title-section">
        <FaHome className="icon" />
        <div className="title-text">
          <h1>Tableau de Bord</h1>
          <p>{formattedDate}</p>
        </div>
      </div>
      <img src="/profile.jpg" alt="Profil" className="profile-pic" />
    </header>
  );
}
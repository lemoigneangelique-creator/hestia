import DashboardHeader from "./components/accueil/DashboardHeader";
import StatsCards from "./components/accueil/StatsCards";
import TaskList from "./components/accueil/TaskList";
import BottomNav from "./components/accueil/BottomNav";
import "./styles/dashboard.css";

export default function App() {
  return (
    <div className="dashboard">
      <DashboardHeader />
      <StatsCards />
      <TaskList />
      <BottomNav />
    </div>
  );
}

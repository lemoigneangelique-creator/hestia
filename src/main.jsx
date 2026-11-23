import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import TaskListScreen from "./components/taches/TasksPage.jsx";
import HistoryPage from "./components/taches/HistoryPage.jsx";
import ProfilePage from "./components/accueil/ProfilePage.jsx";
import TasksNew from "./components/NouvelleTache/TasksNew.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/tasks" element={<TaskListScreen />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/NouvelleTache" element={<TasksNew />} />
    </Routes>
  </BrowserRouter>
);

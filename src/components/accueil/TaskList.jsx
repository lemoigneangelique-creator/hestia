import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { addMonths, getLocalDateString } from "../../lib/taskDates";
import TaskItem from "./TaskItem";

// composant pour afficher la liste des tâches
export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadTasks() {
      const { data, error: queryError } = await supabase
        .from("tache")
        .select("nom_tache, piece, frequence, date_derniere_maj");

      if (!isMounted) return;

      if (queryError) {
        setError(`Impossible de charger les tâches : ${queryError.message}`);
        setIsLoading(false);
        return;
      }

      const today = getLocalDateString(new Date());
      setTasks(
        data.filter(
          (task) => addMonths(task.date_derniere_maj, task.frequence) === today
        )
      );
      setIsLoading(false);
    }

    loadTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="task-list">
      <h3>Aujourd’hui</h3>
      {isLoading && <p>Chargement des tâches…</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && tasks.length === 0 && (
        <p>Aucune tâche prévue aujourd’hui.</p>
      )}
      {!error &&
        tasks.map((task) => (
          <TaskItem
            key={`${task.nom_tache}-${task.date_derniere_maj}`}
            icon="📋"
            title={task.nom_tache}
            category={task.piece || "Sans pièce"}
            freq={task.frequence ? `Tous les ${task.frequence} mois` : "À planifier"}
          />
        ))}
      <Link className="add-task" to="/NouvelleTache">
        + Ajouter une tâche
      </Link>
    </section>
  );
}

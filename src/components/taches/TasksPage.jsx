
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BottomNav from '../accueil/BottomNav';
import { addMonths, getLocalDateString } from '../../lib/taskDates';
import { supabase } from '../../lib/supabase';

function formatDueDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

// composant pour afficher la page des tâches
export default function TaskListScreen() {
  const [searchParams] = useSearchParams();
  const requestedFilter = searchParams.get('filter');
  const taskFilter = ['today', 'upcoming', 'overdue'].includes(requestedFilter)
    ? requestedFilter
    : null;
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completionError, setCompletionError] = useState(null);
  const [updatingTaskIds, setUpdatingTaskIds] = useState([]);
  const [selectedPiece, setSelectedPiece] = useState('all');
  const [selectedInterlocuteur, setSelectedInterlocuteur] = useState('all');

  useEffect(() => {
    let isMounted = true;

    async function loadTasks() {
      const { data, error: queryError } = await supabase
        .from('tache')
        .select('id, nom_tache, piece, interlocuteur, frequence, date_derniere_maj');

      if (!isMounted) return;

      if (queryError) {
        setError(`Impossible de charger les tâches : ${queryError.message}`);
        setIsLoading(false);
        return;
      }

      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      const nextWeekDate = getLocalDateString(nextWeek);

      setTasks(
        data
          .map((task) => ({
            ...task,
            dueDate: addMonths(task.date_derniere_maj, task.frequence),
          }))
          .filter((task) => task.dueDate !== null && task.dueDate < nextWeekDate)
      );
      setIsLoading(false);
    }

    loadTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  const today = getLocalDateString(new Date());
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekDate = getLocalDateString(nextWeek);
  const pieces = [...new Set(tasks.map((task) => task.piece?.trim()).filter(Boolean))]
    .sort((first, second) => first.localeCompare(second, 'fr'));
  const interlocuteurs = [
    ...new Set(
      tasks.flatMap((task) =>
        (task.interlocuteur ?? '')
          .split('/')
          .map((interlocuteur) => interlocuteur.trim())
          .filter(Boolean)
      )
    ),
  ].sort((first, second) => first.localeCompare(second, 'fr'));
  const filteredTasks = tasks.filter((task) => {
    const piece = task.piece?.trim();
    const interlocuteursForTask = (task.interlocuteur ?? '')
      .split('/')
      .map((interlocuteur) => interlocuteur.trim())
      .filter(Boolean);

    const matchesPiece =
      selectedPiece === 'all' ||
      (selectedPiece === 'none' && !piece) ||
      `piece:${encodeURIComponent(piece)}` === selectedPiece;
    const matchesInterlocuteur =
      selectedInterlocuteur === 'all' ||
      (selectedInterlocuteur === 'none' && interlocuteursForTask.length === 0) ||
      interlocuteursForTask.some(
        (interlocuteur) =>
          `interlocuteur:${encodeURIComponent(interlocuteur)}` === selectedInterlocuteur
      );

    return matchesPiece && matchesInterlocuteur;
  });
  const todayTasks = filteredTasks.filter((task) => task.dueDate === today);
  const upcomingTasks = filteredTasks.filter(
    (task) => task.dueDate > today && task.dueDate < nextWeekDate
  );
  const overdueTasks = filteredTasks.filter((task) => task.dueDate < today);

  async function markTaskComplete(task) {
    const completionDate = getLocalDateString(new Date());
    setCompletionError(null);
    setUpdatingTaskIds((ids) => [...ids, task.id]);

    try {
      const { data, error: updateError } = await supabase
        .from('tache')
        .update({ date_derniere_maj: completionDate })
        .eq('id', task.id)
        .select('id')
        .maybeSingle();

      if (updateError) {
        setCompletionError(`Impossible de terminer la tâche : ${updateError.message}`);
        return;
      }

      if (!data) {
        setCompletionError('Impossible de terminer la tâche : aucune tâche mise à jour.');
        return;
      }

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === task.id
            ? {
                ...currentTask,
                date_derniere_maj: completionDate,
                dueDate: addMonths(completionDate, currentTask.frequence),
              }
            : currentTask
        )
      );
    } catch (updateError) {
      setCompletionError(`Impossible de terminer la tâche : ${updateError.message}`);
    } finally {
      setUpdatingTaskIds((ids) => ids.filter((id) => id !== task.id));
    }
  }

  function renderTasks(sectionTasks, showDueDate = false) {
    if (isLoading || error) return null;
    if (sectionTasks.length === 0) return <p>Aucune tâche.</p>;

    return sectionTasks.map((task) => (
      <article className="tasks-card" key={task.id}>
        <span className="tasks-icon" aria-hidden="true">📋</span>
        <div className="tasks-info">
          <h3>{task.nom_tache}</h3>
          <p>
            {task.piece || 'Sans pièce'}
            {task.frequence ? ` · Tous les ${task.frequence} mois` : ''}
            {showDueDate ? ` · ${formatDueDate(task.dueDate)}` : ''}
          </p>
        </div>
        <div className="tasks-actions">
          <button
            type="button"
            className="tasks-done"
            disabled={updatingTaskIds.includes(task.id)}
            onClick={() => markTaskComplete(task)}
          >
            {updatingTaskIds.includes(task.id) ? 'Mise à jour…' : 'Terminé'}
          </button>
        </div>
      </article>
    ));
  }

  return (
    <main className="tasks-page">
      <header className="tasks-header">
        <h1>
          {taskFilter === 'today' && 'Tâches du jour'}
          {taskFilter === 'upcoming' && 'Tâches à venir'}
          {taskFilter === 'overdue' && 'Tâches en retard'}
          {!taskFilter && 'Liste des tâches'}
        </h1>
      </header>

      {error && <p role="alert">{error}</p>}
      {completionError && <p role="alert">{completionError}</p>}
      {isLoading && <p>Chargement des tâches…</p>}

      {!isLoading && !error && tasks.length > 0 && (
        <div className="tasks-filter">
          <label htmlFor="tasks-piece-filter">Filtrer par pièce</label>
          <select
            id="tasks-piece-filter"
            value={selectedPiece}
            onChange={(event) => setSelectedPiece(event.target.value)}
          >
            <option value="all">Toutes les pièces</option>
            <option value="none">Sans pièce</option>
            {pieces.map((piece) => (
              <option key={piece} value={`piece:${encodeURIComponent(piece)}`}>
                {piece}
              </option>
            ))}
          </select>
          <label htmlFor="tasks-interlocuteur-filter">Filtrer par interlocuteur</label>
          <select
            id="tasks-interlocuteur-filter"
            value={selectedInterlocuteur}
            onChange={(event) => setSelectedInterlocuteur(event.target.value)}
          >
            <option value="all">Tous les interlocuteurs</option>
            <option value="none">Sans interlocuteur</option>
            {interlocuteurs.map((interlocuteur) => (
              <option
                key={interlocuteur}
                value={`interlocuteur:${encodeURIComponent(interlocuteur)}`}
              >
                {interlocuteur}
              </option>
            ))}
          </select>
        </div>
      )}

      {(!taskFilter || taskFilter === 'today') && (
        <section className="tasks-section">
          <h2>Aujourd’hui</h2>
          {renderTasks(todayTasks)}
        </section>
      )}

      {(!taskFilter || taskFilter === 'upcoming') && (
        <section className="tasks-section">
          <h2>À venir</h2>
          {renderTasks(upcomingTasks, true)}
        </section>
      )}

      {(!taskFilter || taskFilter === 'overdue') && (
        <section className="tasks-section">
          <h2>En retard</h2>
          {renderTasks(overdueTasks, true)}
        </section>
      )}

      <BottomNav />
    </main>
  );
}

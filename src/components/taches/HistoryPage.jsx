import { useEffect, useState } from 'react';
import BottomNav from '../accueil/BottomNav';
import { supabase } from '../../lib/supabase';

function formatUpdatedDate(dateString) {
  if (!dateString) return 'Date non renseignée';

  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return 'Date non renseignée';
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export default function HistoryPage() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPiece, setSelectedPiece] = useState('all');
  const [selectedInterlocuteur, setSelectedInterlocuteur] = useState('all');

  useEffect(() => {
    let isMounted = true;

    async function loadTasks() {
      const { data, error: queryError } = await supabase
        .from('tache')
        .select('id, nom_tache, piece, interlocuteur, date_derniere_maj');

      if (!isMounted) return;

      if (queryError) {
        setError(`Impossible de charger l’historique : ${queryError.message}`);
      } else {
        setTasks(
          [...data].sort((first, second) => {
            const dateOrder = (second.date_derniere_maj || '').localeCompare(
              first.date_derniere_maj || ''
            );
            return dateOrder || first.nom_tache.localeCompare(second.nom_tache, 'fr');
          })
        );
      }
      setIsLoading(false);
    }

    loadTasks();

    return () => {
      isMounted = false;
    };
  }, []);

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

  return (
    <main className="tasks-page">
      <header className="tasks-header">
        <h1>Historique</h1>
      </header>

      {error && <p role="alert">{error}</p>}
      {isLoading && <p>Chargement de l’historique…</p>}

      {!isLoading && !error && (
        <>
          <div className="tasks-filter">
            <label htmlFor="history-piece-filter">Filtrer par pièce</label>
            <select
              id="history-piece-filter"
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
            <label htmlFor="history-interlocuteur-filter">Filtrer par interlocuteur</label>
            <select
              id="history-interlocuteur-filter"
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

          <section className="tasks-section" aria-label="Toutes les tâches">
            {filteredTasks.length === 0 ? (
              <p>Aucune tâche à afficher.</p>
            ) : (
              filteredTasks.map((task) => (
                <article className="tasks-card" key={task.id}>
                  <span className="tasks-icon" aria-hidden="true">📋</span>
                  <div className="tasks-info">
                    <h3>{task.nom_tache}</h3>
                    <p>{task.piece?.trim() || 'Sans pièce'}</p>
                    <p>Dernière mise à jour : {formatUpdatedDate(task.date_derniere_maj)}</p>
                  </div>
                </article>
              ))
            )}
          </section>
        </>
      )}

      <BottomNav />
    </main>
  );
}

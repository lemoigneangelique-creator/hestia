import { supabase } from '../../lib/supabase.js'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function TasksNew() {
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [message, setMessage] = useState(null)

	async function handleSubmit(event) {
		event.preventDefault()
		setIsSubmitting(true)
		setMessage(null)

		const form = event.currentTarget
		const formData = new FormData(form)
		const task = {
			nom_tache: formData.get('nom_tache').trim(),
			piece: formData.get('piece').trim() || null,
			frequence: formData.get('frequence') || null,
			date_derniere_maj: formData.get('date_derniere_maj') || null,
			interlocuteur: formData.get('interlocuteur') || null,
		}

		const { error } = await supabase.from('tache').insert(task)

		if (error) {
			setMessage({ type: 'error', text: `Impossible d’ajouter la tâche : ${error.message}` })
		} else {
			form.reset()
			setMessage({ type: 'success', text: 'La tâche a été ajoutée.' })
		}

		setIsSubmitting(false)
	}

	return (
		<main className="tasks-page">
			<header className="tasks-header">
				<Link className="tasks-back-home" to="/">
					← Retour à l’accueil
				</Link>
				<h1>Nouvelle tâche</h1>
			</header>

			<form className="task-form" onSubmit={handleSubmit}>
				<label>
					Nom de la tâche
					<input name="nom_tache" type="text" maxLength="120" required />
				</label>

				<label>
					Pièce concernée
					<input name="piece" type="text" maxLength="80" />
				</label>

				<label>
					Fréquence de mise à jour (en mois)
					<input name="frequence" type="number" min="0" />
				</label>

				<label>
					Date de dernière mise à jour
					<input name="date_derniere_maj" type="date" />
				</label>

				<label>
					Interlocuteur
					<input name="interlocuteur" type="text" maxLength="80" />
				</label>

				{message && (
					<p className={`task-form-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
						{message.text}
					</p>
				)}

				<button className="tasks-done task-form-submit" type="submit" disabled={isSubmitting}>
					{isSubmitting ? 'Ajout en cours…' : 'Ajouter la tâche'}
				</button>
			</form>
		</main>
	)
}


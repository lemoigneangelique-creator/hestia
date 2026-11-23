import { useEffect, useState } from 'react';
import BottomNav from './BottomNav';
import { supabase } from '../../lib/supabase';

const avatarColors = ['#d9b18c', '#c4c98c', '#d9a69b', '#a8bdad', '#b6a4c7'];

export default function ProfilePage() {
  const [members, setMembers] = useState([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);
  const [membersError, setMembersError] = useState(null);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadMembers() {
      const { data, error: queryError } = await supabase
        .from('famille')
        .select('membres')
        .limit(1)
        .maybeSingle();

      if (!isMounted) return;

      if (queryError) {
        setMembersError(`Impossible de charger les membres du foyer : ${queryError.message}`);
      } else if (data?.membres != null && !Array.isArray(data.membres)) {
        setMembersError('Le champ « membres » doit contenir une liste de membres.');
      } else {
        setMembers(data?.membres ?? []);
      }

      setIsLoadingMembers(false);
    }

    loadMembers();

    return () => {
      isMounted = false;
    };
  }, []);

  function addMember(event) {
    event.preventDefault();
    const name = newMemberName.trim();
    if (!name) return;

    setMembers((currentMembers) => [...currentMembers, name]);
    setNewMemberName('');
    setIsAddingMember(false);
  }

  return (
    <main className="profile-page">
      <header className="profile-hero">
        <span className="profile-home-icon" aria-hidden="true">🏠</span>
        <div>
          <p className="profile-eyebrow">Mon espace</p>
          <h1>Profil &amp; Foyer</h1>
        </div>
      </header>

      <section className="profile-card" aria-labelledby="profile-name">
        <div className="profile-identity">
          <div className="profile-avatar profile-avatar-main" role="img" aria-label="Avatar d’Angélique">
            A
          </div>
          <div>
            <h2 id="profile-name">Angélique</h2>
            <p>Responsable des tâches</p>
          </div>
        </div>

        <dl className="profile-details">
          <div>
            <dt>Nom complet</dt>
            <dd>Angélique — nom à compléter</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>À renseigner</dd>
          </div>
          <div>
            <dt>Rôle dans le foyer</dt>
            <dd>Responsable des tâches</dd>
          </div>
        </dl>
      </section>

      <section className="profile-card household-card" aria-labelledby="household-title">
        <div className="household-heading">
          <div>
            <h2 id="household-title">Membres du foyer</h2>
            <p>{isLoadingMembers ? 'Chargement…' : `${members.length} membres`}</p>
          </div>
          <button
            type="button"
            className="add-member-button"
            aria-label="Ajouter un membre"
            aria-expanded={isAddingMember}
            onClick={() => setIsAddingMember((isOpen) => !isOpen)}
          >
            +
          </button>
        </div>

        {isAddingMember && (
          <form className="add-member-form" onSubmit={addMember}>
            <label htmlFor="new-member-name">Prénom du membre</label>
            <div>
              <input
                id="new-member-name"
                value={newMemberName}
                onChange={(event) => setNewMemberName(event.target.value)}
                maxLength={60}
                required
                autoFocus
              />
              <button type="submit">Ajouter</button>
            </div>
          </form>
        )}

        <ul className="household-members">
          {!isLoadingMembers && membersError && <li role="alert">{membersError}</li>}
          {!isLoadingMembers && !membersError && members.map((member, index) => (
            <li className="household-member" key={`${member}-${index}`}>
              <span
                className="profile-avatar member-avatar"
                style={{ '--avatar-color': avatarColors[index % avatarColors.length] }}
                aria-hidden="true"
              >
                {member.charAt(0).toLocaleUpperCase('fr')}
              </span>
              <span>{member}</span>
            </li>
          ))}
          {!isLoadingMembers && !membersError && members.length === 0 && (
            <li>Aucun membre enregistré.</li>
          )}
        </ul>
      </section>

      <BottomNav />
    </main>
  );
}

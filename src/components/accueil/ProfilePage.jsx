import { useEffect, useState } from 'react';
import BottomNav from './BottomNav';
import { supabase } from '../../lib/supabase';

const avatarColors = ['#d9b18c', '#c4c98c', '#d9a69b', '#a8bdad', '#b6a4c7'];

function getMemberRole(roles, memberName) {
  if (typeof roles === 'string' && roles.trim()) return roles.trim();

  if (roles && typeof roles === 'object' && !Array.isArray(roles)) {
    const role = roles[memberName] ?? roles.role;
    if (typeof role === 'string' && role.trim()) return role.trim();
  }

  return 'Rôle à définir';
}

export default function ProfilePage() {
  const [members, setMembers] = useState([]);
  const [selectedMemberIndex, setSelectedMemberIndex] = useState(0);
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);
  const [membersError, setMembersError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadMembers() {
      const { data, error: queryError } = await supabase
        .from('famille')
        .select('id, membres, roles')
        .order('id', { ascending: true });

      if (!isMounted) return;

      if (queryError) {
        setMembersError(`Impossible de charger les membres du foyer : ${queryError.message}`);
      } else if (
        !Array.isArray(data) ||
        data.some(
          (member) =>
            !member || typeof member.membres !== 'string' || !member.membres.trim()
        )
      ) {
        setMembersError('Chaque ligne doit contenir le nom d’un membre.');
      } else {
        setMembers(
          data.map((member) => ({
            ...member,
            membres: member.membres.trim(),
          }))
        );
        setSelectedMemberIndex(0);
      }

      setIsLoadingMembers(false);
    }

    loadMembers();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedMember = members[selectedMemberIndex];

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
          <div
            className="profile-avatar profile-avatar-main"
            role="img"
            aria-label={selectedMember ? `Avatar de ${selectedMember.membres}` : 'Aucun membre sélectionné'}
          >
            {selectedMember?.membres.charAt(0).toLocaleUpperCase('fr') || '?'}
          </div>
          <div>
            <h2 id="profile-name">{selectedMember?.membres || 'Aucun membre sélectionné'}</h2>
            <p>
              {selectedMember
                ? getMemberRole(selectedMember.roles, selectedMember.membres)
                : 'Aucun membre dans le foyer'}
            </p>
          </div>
        </div>
      </section>

      <section className="profile-card household-card" aria-labelledby="household-title">
        <div className="household-heading">
          <div>
            <h2 id="household-title">Membres du foyer</h2>
            <p>
              {isLoadingMembers
                ? 'Chargement…'
                : `${members.length} ${members.length === 1 ? 'membre' : 'membres'}`}
            </p>
          </div>
        </div>

        <ul className="household-members">
          {!isLoadingMembers && membersError && <li role="alert">{membersError}</li>}
          {!isLoadingMembers && !membersError && members.map((member, index) => (
            <li className="household-member" key={member.id ?? `${member.membres}-${index}`}>
              <button
                type="button"
                className="household-member-button"
                aria-pressed={selectedMemberIndex === index}
                onClick={() => setSelectedMemberIndex(index)}
              >
                <span
                  className="profile-avatar member-avatar"
                  style={{ '--avatar-color': avatarColors[index % avatarColors.length] }}
                  aria-hidden="true"
                >
                  {member.membres.charAt(0).toLocaleUpperCase('fr') || '?'}
                </span>
                <span className="household-member-name">{member.membres}</span>
                <span className="household-member-role">
                  {getMemberRole(member.roles, member.membres)}
                </span>
              </button>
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

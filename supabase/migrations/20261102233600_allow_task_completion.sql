grant update (date_derniere_maj) on public.tache to anon, authenticated;

create policy "Allow task completion"
  on public.tache
  for update
  to anon, authenticated
  using (true)
  with check (true);

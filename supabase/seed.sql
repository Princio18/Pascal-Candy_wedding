-- Données de démonstration (à exécuter après 0001_init.sql)

insert into public.guests (first_name, last_name, household, seats) values
  ('Alice', 'Martin', 'Famille Martin', 2),
  ('Bruno', 'Dupont', 'Famille Dupont', 3),
  ('Camille', 'Leroy', null, 1),
  ('David', 'Nguyen', 'Famille Nguyen', 2),
  ('Emma', 'Bernard', null, 1);

insert into public.albums (title, sort_order) values
  ('Cérémonie', 1),
  ('Soirée', 2);

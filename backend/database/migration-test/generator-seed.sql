-- Synthetic lookup rows for run-generator-test.sh (no real data). Loaded after the migrations.
-- Two races with own names, so the test can check that names fit race and gender.
INSERT INTO race (race_ID, racename, max_age, adult_age, teen_age, promt, verbreitung, verbreitung_in_promille) VALUES
 (101, 'Mensch', 90, 18, 13, 'human features', 'verbreitet', 600),
 (102, 'Elf', 750, 100, 60, 'pointed ears', 'Selten', 50);
INSERT INTO npc_gender (id, npc_gender) VALUES (101, 'Male'), (102, 'Female');
INSERT INTO npc_first_name (id, first_name, race_ID, gender_id) VALUES
 (101, 'Bran', 101, 101), (102, 'Mara', 101, 102), (103, 'Lira', 102, 102), (104, 'Thalion', 102, 101);
INSERT INTO npc_last_name (id, last_name, race_id) VALUES (101, 'Stein', 101), (102, 'Laubwind', 102);
INSERT INTO npc_level (id, lvl_value) VALUES (101, 1), (102, 5);
INSERT INTO npc_class (id, name) VALUES (101, 'Krieger'), (102, 'Magier');
INSERT INTO npc_subclass (id, name, class_id) VALUES (101, 'Kampfmeister', 101), (102, 'Hexer', 102);
INSERT INTO npc_top (id, name, gender) VALUES (101, 'Wams', 'Male'), (102, 'Mieder', 'Female'), (103, 'Umhang', 'Unisex');
INSERT INTO npc_hair_color (id, name) VALUES (101, 'silbern');
INSERT INTO npc_beard_style (id, name) VALUES (101, 'Vollbart');
INSERT INTO npc_personality (id, description) VALUES (101, 'neugierig');
-- Enough elf names for a family: each NPC of one user needs its own pair of first and last name.
INSERT INTO npc_first_name (id, first_name, race_ID, gender_id) VALUES
 (105, 'Aerin', 102, 102), (106, 'Elanor', 102, 102), (107, 'Faelis', 102, 102), (108, 'Ilyra', 102, 102),
 (109, 'Naeris', 102, 102), (110, 'Aerendil', 102, 101), (111, 'Caelum', 102, 101), (112, 'Elrin', 102, 101),
 (113, 'Galion', 102, 101), (114, 'Saelor', 102, 101);

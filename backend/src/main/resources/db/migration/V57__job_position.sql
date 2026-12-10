-- Job positions and the junction to the shop types: which positions a shop type hires (a tavern hires no doctor).
-- The settlement generator takes the employees of a shop only from this list. An admin page edits both tables later.
-- Merge into RealmQuill: renumber (V54 or later). The default links match the shop types by name; names that differ
-- in RealmQuill get no default link and must be linked on the admin page.
CREATE TABLE job_position (
    id   INT         NOT NULL AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uq_job_position_name UNIQUE (name)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE shop_type_job_position (
    shop_type_ID    INT NOT NULL,
    job_position_id INT NOT NULL,
    PRIMARY KEY (shop_type_ID, job_position_id),
    CONSTRAINT fk_stjp_shop_type FOREIGN KEY (shop_type_ID) REFERENCES shop_type (shop_type_ID) ON DELETE CASCADE,
    CONSTRAINT fk_stjp_job_position FOREIGN KEY (job_position_id) REFERENCES job_position (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO job_position (name) VALUES
    ('Wirt'), ('Schankmagd'), ('Koch'), ('Küchenhilfe'), ('Kellner'), ('Stallbursche'), ('Bankier'), ('Kassier'),
    ('Wächter'), ('Bogner'), ('Pfeilmacher'), ('Bibliothekar'), ('Schreiber'), ('Buchhändler'), ('Händler'),
    ('Verkäufer'), ('Lehrling'), ('Kurtisane'), ('Türsteher'), ('Kräuterkundiger'), ('Alchemist'), ('Heiler'),
    ('Arzt'), ('Verzauberer'), ('Musikant'), ('Instrumentenbauer'), ('Plattner'), ('Waffenschmied'), ('Schmied'),
    ('Schneider'), ('Näherin'), ('Croupier'), ('Pferdeknecht'), ('Bader'), ('Schauspieler'), ('Bühnenmeister');

-- One statement per shop type: portable between MySQL 8 and H2 (no row value lists).
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Taverne'
WHERE j.name IN ('Wirt', 'Schankmagd', 'Koch', 'Küchenhilfe', 'Stallbursche', 'Türsteher', 'Musikant');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Bank'
WHERE j.name IN ('Bankier', 'Kassier', 'Wächter', 'Schreiber');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Bogner'
WHERE j.name IN ('Bogner', 'Pfeilmacher', 'Lehrling', 'Verkäufer');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Bücherei'
WHERE j.name IN ('Bibliothekar', 'Schreiber', 'Buchhändler', 'Lehrling');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Einkauf (Diverses)'
WHERE j.name IN ('Händler', 'Verkäufer', 'Lehrling');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Freudenhaus'
WHERE j.name IN ('Kurtisane', 'Türsteher', 'Wirt', 'Musikant');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Kräuterladen'
WHERE j.name IN ('Kräuterkundiger', 'Alchemist', 'Verkäufer', 'Lehrling');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Magische Gegenstände'
WHERE j.name IN ('Verzauberer', 'Alchemist', 'Händler', 'Wächter');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Musikgeschäft'
WHERE j.name IN ('Instrumentenbauer', 'Musikant', 'Verkäufer', 'Lehrling');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Rüstungen'
WHERE j.name IN ('Plattner', 'Schmied', 'Verkäufer', 'Lehrling');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Schmiede'
WHERE j.name IN ('Schmied', 'Waffenschmied', 'Lehrling');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Schneider'
WHERE j.name IN ('Schneider', 'Näherin', 'Lehrling', 'Verkäufer');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Spielhaus'
WHERE j.name IN ('Croupier', 'Türsteher', 'Kellner', 'Kassier');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Restaurant'
WHERE j.name IN ('Koch', 'Küchenhilfe', 'Kellner', 'Wirt');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Stallung'
WHERE j.name IN ('Pferdeknecht', 'Stallbursche', 'Händler');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Badehaus'
WHERE j.name IN ('Bader', 'Heiler', 'Kassier');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Heiler'
WHERE j.name IN ('Heiler', 'Arzt', 'Kräuterkundiger', 'Lehrling');
INSERT INTO shop_type_job_position (shop_type_ID, job_position_id)
SELECT s.shop_type_ID, j.id FROM shop_type s JOIN job_position j ON s.name = 'Theater'
WHERE j.name IN ('Schauspieler', 'Bühnenmeister', 'Musikant', 'Kassier');

-- Order of the images of one entity, for example the floors of a shop interior (0 = first).
-- Existing images keep their order by upload time.
ALTER TABLE gallery_image ADD COLUMN sort_order INT NOT NULL DEFAULT 0;

UPDATE gallery_image image
    JOIN (SELECT id, ROW_NUMBER() OVER (PARTITION BY owner_id, subject, subject_id ORDER BY created_at, id) - 1 AS rank_in_subject
          FROM gallery_image) ranked ON ranked.id = image.id
SET image.sort_order = ranked.rank_in_subject;

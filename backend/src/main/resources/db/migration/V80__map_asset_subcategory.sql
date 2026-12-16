-- Subcategory of an asset inside its section (e.g. INTERIOR: 'stuehle', DECO: 'baeume'). The catalog with groups and
-- labels lives in the frontend (maps/usecase/assetCategories.js); the server checks only the form of the key.
ALTER TABLE map_asset ADD COLUMN subcategory VARCHAR(40) NULL;

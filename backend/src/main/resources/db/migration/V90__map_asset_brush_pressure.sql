-- Pressure dynamics of a brush (for example from a MyPaint .myb file): size and opacity of a dab as factor of the
-- brush values when the pen has no pressure; at full pressure the factor is 1. NULL: the brush ignores the pressure.
ALTER TABLE map_asset
    ADD COLUMN brush_pressure_size DOUBLE NULL,
    ADD COLUMN brush_pressure_opacity DOUBLE NULL;

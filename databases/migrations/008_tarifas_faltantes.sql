-- Completa las combinaciones de ruta y tipo de carga que no tenían tarifa.
-- Valores referenciales. No modifica tarifas existentes.
INSERT INTO tarifa_referencial (ruta_id, tipo_carga_id, valor, fecha_vigencia_desde)
SELECT r.id_ruta, tc.id_tipo_carga, nueva.valor, DATE '2026-01-01'
FROM (VALUES
  ('Puerto Montt', 'Castro',  'Carga Seca a Granel',   140000),
  ('Castro',       'Quellón', 'Perecederos',            80000),
  ('Castro',       'Quellón', 'Materiales Peligrosos', 135000),
  ('Castro',       'Quellón', 'Carga Seca a Granel',    65000),
  ('Ancud',        'Castro',  'Perecederos',            70000),
  ('Ancud',        'Castro',  'Materiales Peligrosos', 115000),
  ('Ancud',        'Castro',  'Carga Seca a Granel',    55000),
  ('Puerto Montt', 'Quellón', 'Carga General',         210000),
  ('Puerto Montt', 'Quellón', 'Perecederos',           245000),
  ('Puerto Montt', 'Quellón', 'Materiales Peligrosos', 405000),
  ('Puerto Montt', 'Quellón', 'Carga Seca a Granel',   190000)
) AS nueva (origen, destino, tipo, valor)
INNER JOIN ruta AS r ON r.origen = nueva.origen AND r.destino = nueva.destino
INNER JOIN tipo_carga AS tc ON tc.nombre = nueva.tipo
WHERE NOT EXISTS (
  SELECT 1 FROM tarifa_referencial AS t
  WHERE t.ruta_id = r.id_ruta AND t.tipo_carga_id = tc.id_tipo_carga
);

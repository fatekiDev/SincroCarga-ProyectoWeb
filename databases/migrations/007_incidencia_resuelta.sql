ALTER TABLE historial_cumplimiento DROP CONSTRAINT IF EXISTS chk_historial_tipo_evento;

ALTER TABLE historial_cumplimiento
  ADD CONSTRAINT chk_historial_tipo_evento
  CHECK (tipo_evento IN (
    'Inicio de viaje', 'Entrega a tiempo', 'Entrega completada',
    'Retraso', 'Incidencia', 'Incidencia resuelta', 'Cancelacion'
  ));

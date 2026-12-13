// Pruebas de integración del esquema físico. Requieren PostgreSQL con el DDL
// base y las migraciones aplicadas (en CI lo hace .github/workflows/ci.yml).
// Sin PGHOST ni DATABASE_URL se omiten, para que `npm test` funcione sin BD.
import assert from 'node:assert/strict'
import test, { after } from 'node:test'

const hasDb = Boolean(process.env.PGHOST || process.env.DATABASE_URL)
const skip = hasDb ? false : 'Sin PostgreSQL configurado (PGHOST/DATABASE_URL)'
const { pool } = hasDb ? await import('../src/db/pool.js') : {}

after(async () => { if (pool) await pool.end() })

async function inRollback(callback) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    return await callback(client)
  } finally {
    await client.query('ROLLBACK')
    client.release()
  }
}

async function expectSqlState(client, sql, params, code) {
  await client.query('SAVEPOINT s')
  await assert.rejects(client.query(sql, params), (error) => error.code === code)
  await client.query('ROLLBACK TO s')
}

test('el esquema tiene las 24 tablas', { skip }, async () => {
  const { rows } = await pool.query(
    `SELECT count(*)::int AS n FROM information_schema.tables
     WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`)
  assert.equal(rows[0].n, 24)
})

test('ninguna FK usa NO ACTION implícito en ON DELETE', { skip }, async () => {
  const { rows } = await pool.query(
    `SELECT conname FROM pg_constraint WHERE contype = 'f' AND confdeltype = 'a'`)
  assert.deepEqual(rows, [])
})

test('pago -> viaje es RESTRICT (los pagos no se borran en cascada)', { skip }, async () => {
  const { rows } = await pool.query(
    `SELECT confdeltype FROM pg_constraint WHERE conname = 'pago_viaje_id_fkey'`)
  assert.equal(rows[0].confdeltype, 'r')
})

test('CHECK rechaza peso no positivo y NOT NULL rechaza fechas nulas', { skip }, async () => {
  await inRollback(async (client) => {
    await expectSqlState(client,
      `INSERT INTO carga (cliente_id, tipo_carga_id, descripcion, peso_kg, volumen_m3)
       SELECT id_cliente, 1, 'x', -1, 1 FROM cliente LIMIT 1`, [], '23514')
    await expectSqlState(client,
      `INSERT INTO cliente (tipo_cliente_id, rut, nombre_razon_social, email, telefono, fecha_registro)
       VALUES (1, '12.345.678-5', 'x', 'a@b.cl', '1', NULL)`, [], '23502')
    await expectSqlState(client,
      `INSERT INTO cliente (tipo_cliente_id, rut, nombre_razon_social, email, telefono)
       VALUES (1, 'no-es-rut', 'x', 'a@b.cl', '1')`, [], '23514')
  })
})

test('no se puede borrar un viaje que ya tiene pago', { skip }, async () => {
  await inRollback(async (client) => {
    const { rows } = await client.query(
      `SELECT v.id_viaje, c.cliente_id AS id_cliente
       FROM viaje v JOIN match m ON m.id_match = v.match_id
       JOIN postulacion post ON post.id_postulacion = m.postulacion_id
       JOIN publicacion_carga pc ON pc.id_publicacion = post.publicacion_id
       JOIN carga c ON c.id_carga = pc.carga_id LIMIT 1`)
    assert.ok(rows[0], 'el DDL base debe traer al menos un viaje de prueba')
    const { id_viaje, id_cliente } = rows[0]
    await client.query(
      `INSERT INTO pago (viaje_id, cliente_id, tarifa_propuesta, comision_porcentaje,
         comision, iva_porcentaje, iva, total_cliente)
       VALUES ($1, $2, 1000, 10, 100, 19, 19, 1119)`, [id_viaje, id_cliente])
    await expectSqlState(client, 'DELETE FROM viaje WHERE id_viaje = $1', [id_viaje], '23503')
  })
})

test('el listado público omite las cargas con plazo vencido', { skip }, async () => {
  const { findAvailablePublications } = await import('../src/models/publicacion.model.js')
  const { rows } = await pool.query(`
    SELECT id_publicacion FROM publicacion_carga
    WHERE estado = 'Disponible' AND fecha_limite_postulacion < CURRENT_DATE
  `)
  assert.ok(rows.length > 0, 'los datos de ejemplo deben incluir cargas vencidas')
  const listed = new Set((await findAvailablePublications()).map(({ id }) => id))
  assert.ok(rows.every((row) => !listed.has(row.id_publicacion)))
})

test('las columnas DATE se entregan como día, sin zona horaria', { skip }, async () => {
  const { rows } = await pool.query("SELECT DATE '2026-12-18' AS dia")
  assert.equal(rows[0].dia, '2026-12-18')
})

test('un dueño-conductor se registra con el mismo RUT, y ese RUT no se puede reutilizar', { skip }, async (t) => {
  const { registerAccount } = await import('../src/models/auth.model.js')
  const account = (email, patente) => ({
    email,
    passwordHash: 'hash-de-prueba',
    role: 'camionero',
    profile: {
      empresa: { rut: '99.999.999-9', razonSocial: 'Dueño de prueba' },
      conductor: {
        rut: '99.999.999-9',
        nombre: 'Dueño de prueba',
        telefono: '+56912345678',
        licencia: 'PRUEBA-1',
        licenciaVencimiento: '2099-01-01',
      },
      camion: {
        tipo: 'Camión simple', patente, marca: 'Marca', modelo: 'Modelo',
        anio: 2020, capacidadKg: 1000, capacidadM3: 10,
      },
    },
  })
  t.after(async () => {
    await pool.query("DELETE FROM transportista WHERE rut_empresa = '99.999.999-9'")
    await pool.query("DELETE FROM rut_registrado WHERE rut_normalizado = '999999999'")
  })

  const { user } = await registerAccount(account('dueno@prueba.invalid', 'ZZZZ-98'))
  assert.equal(user.rol, 'camionero')
  await assert.rejects(
    registerAccount(account('otro@prueba.invalid', 'ZZZZ-99')),
    (error) => error.constraint === 'uq_rut_registrado',
  )
})

test('resolver una incidencia desbloquea el viaje, y una nueva lo vuelve a bloquear', { skip }, async (t) => {
  const { resolveJourneyIncidents } = await import('../src/models/seguimiento.model.js')
  const { getActiveAdminJourneys } = await import('../src/models/admin.model.js')
  const { rows: [{ id_viaje }] } = await pool.query("SELECT id_viaje FROM viaje WHERE estado = 'En Progreso' LIMIT 1")
  const { rows: [{ ultimo }] } = await pool.query('SELECT COALESCE(MAX(id_historial), 0) AS ultimo FROM historial_cumplimiento')
  t.after(() => pool.query('DELETE FROM historial_cumplimiento WHERE viaje_id = $1 AND id_historial > $2', [id_viaje, ultimo]))
  const report = (text) => pool.query(
    "INSERT INTO historial_cumplimiento (viaje_id, tipo_evento, descripcion) VALUES ($1, 'Incidencia', $2)",
    [id_viaje, text],
  )
  const openProblems = async () => (await getActiveAdminJourneys()).find(({ id }) => id === id_viaje).problemas

  assert.equal(await resolveJourneyIncidents(id_viaje), false)
  await report('Primera')
  assert.deepEqual(await openProblems(), ['Primera'])
  assert.equal(await resolveJourneyIncidents(id_viaje), true)
  assert.deepEqual(await openProblems(), [])
  await report('Segunda')
  assert.deepEqual(await openProblems(), ['Segunda'])
})

test('todas las rutas tienen tarifa vigente para cada tipo de carga', { skip }, async () => {
  const { rows } = await pool.query(`
    SELECT r.origen, r.destino, tc.nombre
    FROM ruta r CROSS JOIN tipo_carga tc
    WHERE NOT EXISTS (
      SELECT 1 FROM tarifa_referencial t
      WHERE t.ruta_id = r.id_ruta AND t.tipo_carga_id = tc.id_tipo_carga
        AND t.fecha_vigencia_desde <= CURRENT_DATE
        AND (t.fecha_vigencia_hasta IS NULL OR t.fecha_vigencia_hasta >= CURRENT_DATE))`)
  assert.deepEqual(rows, [])
})

test('el reporte incluye los pagos retenidos y los viajes completados hoy', { skip }, async (t) => {
  const { getAdminReport } = await import('../src/models/admin.model.js')
  const before = await getAdminReport('30d')
  const { rows: [done] } = await pool.query(
    "SELECT id_viaje, fecha_inicio::text, fecha_fin::text FROM viaje WHERE estado = 'Completado' ORDER BY fecha_fin DESC LIMIT 1")
  t.after(() => pool.query('UPDATE viaje SET fecha_inicio = $2, fecha_fin = $3 WHERE id_viaje = $1',
    [done.id_viaje, done.fecha_inicio, done.fecha_fin]))
  await pool.query("UPDATE viaje SET fecha_inicio = NOW() - INTERVAL '1 hour', fecha_fin = NOW() WHERE id_viaje = $1", [done.id_viaje])
  const { rows: [held] } = await pool.query(`
    INSERT INTO pago (viaje_id, cliente_id, tarifa_propuesta, comision_porcentaje,
      comision, iva_porcentaje, iva, total_cliente, estado, fecha_retenido)
    SELECT v.id_viaje, c.cliente_id, 1000, 10, 100, 19, 19, 1119, 'Retenido', NOW()
    FROM viaje v JOIN match m ON m.id_match = v.match_id
    JOIN postulacion po ON po.id_postulacion = m.postulacion_id
    JOIN publicacion_carga pc ON pc.id_publicacion = po.publicacion_id
    JOIN carga c ON c.id_carga = pc.carga_id
    WHERE v.estado = 'En Progreso' AND NOT EXISTS (SELECT 1 FROM pago WHERE viaje_id = v.id_viaje)
    LIMIT 1 RETURNING id_pago`)
  t.after(() => pool.query('DELETE FROM pago WHERE id_pago = $1', [held.id_pago]))

  const report = await getAdminReport('30d')
  assert.equal(report.pagosRetenidos, before.pagosRetenidos + 1119)
  assert.equal(report.fletesPorSemana.at(-1).cantidad, 1)
})

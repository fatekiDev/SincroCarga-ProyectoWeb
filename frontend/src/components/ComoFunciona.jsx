import './ComoFunciona.css'

function ComoFunciona() {
  return (
    <section id="matching" className="how" aria-labelledby="how-title">
      <div className="container how__inner">
        <h2 id="how-title">Así funciona SincroCarga</h2>
        <p className="how__subtitle">
          Un ejemplo de envío entre Puerto Montt y Castro.
        </p>

        <div className="how__grid">
          <article className="how__card">
            <h3>El cliente publica su carga</h3>
            <dl className="how__field">
              <dt>Ruta</dt>
              <dd>Puerto Montt → Castro</dd>
            </dl>
            <dl className="how__field">
              <dt>Carga</dt>
              <dd>Carga general · 1.000 kg · 4 m³</dd>
            </dl>
          </article>

          <article className="how__card">
            <h3>Elige entre los transportistas que postulan</h3>
            <dl className="how__field">
              <dt>Transportista</dt>
              <dd>Verificado · camión de 8 toneladas</dd>
            </dl>
            <dl className="how__field">
              <dt>Tarifa ofrecida, con cruce marítimo</dt>
              <dd>$163.000</dd>
            </dl>
          </article>
        </div>
      </div>
    </section>
  )
}

export default ComoFunciona

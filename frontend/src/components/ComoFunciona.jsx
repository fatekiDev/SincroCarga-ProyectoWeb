import './ComoFunciona.css'

const STEPS = [
  { title: 'Publica', text: 'Indica la ruta y qué envías. La app calcula una tarifa de referencia.' },
  { title: 'Elige', text: 'Compara a los transportistas verificados que postulan y acepta a uno.' },
  { title: 'Paga', text: 'Ves el total con comisión e IVA antes de pagar. El dinero queda retenido.' },
  { title: 'Confirma', text: 'Sigue el viaje y confirma la recepción. Recién ahí se libera el pago.' },
]

function ComoFunciona() {
  return (
    <section id="matching" className="how" aria-labelledby="how-title">
      <div className="container how__inner">
        <h2 id="how-title">Así funciona SincroCarga</h2>
        <p className="how__subtitle">
          El transportista recibe su pago cuando tú recibes la carga.
        </p>

        <ol className="how__steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>

        <section className="how__example" aria-labelledby="how-example-title">
          <h3 id="how-example-title">Un envío de ejemplo</h3>
          <dl>
            <div>
              <dt>Ruta</dt>
              <dd>Puerto Montt → Castro</dd>
            </div>
            <div>
              <dt>Carga general</dt>
              <dd>1.000 kg · 4 m³</dd>
            </div>
            <div>
              <dt>Tarifa propuesta, con cruce marítimo</dt>
              <dd>$163.000</dd>
            </div>
          </dl>
        </section>
      </div>
    </section>
  )
}

export default ComoFunciona

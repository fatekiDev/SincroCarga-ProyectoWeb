import Button from './button'
import { useNavigate } from 'react-router-dom'
import heroBg from '../assets/hero-bg.jpg'
import './Presentacion.css'

const STEPS = [
  { title: 'Publica', text: 'Indica qué envías y la ruta.' },
  { title: 'Elige', text: 'Acepta al transportista que prefieras.' },
  { title: 'Sigue', text: 'Acompaña el viaje hasta la entrega.' },
]

function Presentacion() {
  const navigate = useNavigate()

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <img
        src={heroBg}
        alt="Palafitos de Castro, Chiloé, junto al mar"
        className="hero__bg"
      />
      <div className="hero__overlay" aria-hidden="true"></div>

      <div className="container hero__content">
        <div className="hero__intro">
          <h1 id="hero-title">Tu carga viaja en camiones que ya van a Chiloé</h1>
          <p className="hero__subtitle">
            La plataforma que conecta espacio disponible con carga real en Chiloé.
          </p>
          <p className="hero__paragraph">
            Publica lo que necesitas enviar y recibe postulaciones de transportistas verificados.
          </p>
        </div>

        <div className="hero__bottom">
          <div className="hero__ctas">
            <div className="hero__cta-card">
              <p>¿Necesitas enviar un pedido?</p>
              <Button fullWidth variant="primary" onClick={() => navigate('/publicar')}>Publicar carga</Button>
            </div>
            <div className="hero__cta-card">
              <p>¿Eres camionero?</p>
              <Button fullWidth variant="primary" onClick={() => navigate('/registro?perfil=camionero')}>Registrarme</Button>
            </div>
          </div>

          <ol className="hero__steps" aria-label="Cómo enviar una carga">
            {STEPS.map((step) => (
              <li key={step.title}>
                <p className="hero__step-title">{step.title}</p>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <p className="hero__note">
          Versión de demostración: los pagos son simulados y no se transfiere dinero.
        </p>
      </div>
    </section>
  )
}

export default Presentacion

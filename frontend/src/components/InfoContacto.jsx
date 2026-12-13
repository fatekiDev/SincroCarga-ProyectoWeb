import logo from '../assets/logoprincipal.svg'
import { Link } from 'react-router-dom'
import { getHomePath } from '../auth/session'
import './InfoContacto.css'

function InfoContacto({ session }) {
  return (
    <footer id="contacto" className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <div className="site-footer__brand-row">
            <Link to={getHomePath(session)} className="site-footer__brand-link" aria-label="SincroCarga, ir a mi inicio">
              <img src={logo} alt="" aria-hidden="true" className="site-footer__logo" />
              <span className="site-footer__brand">SincroCarga</span>
            </Link>
          </div>
          <p className="site-footer__tagline">
            Conectamos espacio disponible con carga real en Chiloé.
          </p>
        </div>

        <nav aria-labelledby="footer-links">
          <h3 id="footer-links">Enlaces</h3>
          <ul className="site-footer__list">
            <li><Link to="/publicar">Publicar</Link></li>
            <li><a href="#matching">Cómo funciona</a></li>
            <li><a href="#pagos">Pagos seguros</a></li>
          </ul>
        </nav>
      </div>

      <p className="site-footer__copyright">
        © {new Date().getFullYear()} SincroCarga. Todos los derechos reservados.
      </p>
    </footer>
  )
}

export default InfoContacto

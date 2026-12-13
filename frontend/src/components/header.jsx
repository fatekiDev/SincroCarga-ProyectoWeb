import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import Button from './button'
import LogoutButton from './LogoutButton'
import { getHomePath } from '../auth/session'
import logo from '../assets/logoprincipal.svg'
import './header.css'

function Header({ session, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const homePath = getHomePath(session)
  const navRef = useRef(null)
  const toggleRef = useRef(null)

  // El menú va antes que el botón en el DOM: sin esto, Tab saltaría al contenido.
  useEffect(() => {
    if (menuOpen) navRef.current.querySelector('a').focus()
  }, [menuOpen])

  const handleKeyDown = (event) => {
    if (event.key !== 'Escape' || !menuOpen) return
    setMenuOpen(false)
    toggleRef.current.focus()
  }

  return (
    <header className="site-header" onKeyDown={handleKeyDown}>
      <div className="container site-header__inner">
        <Link to={homePath} className="site-header__brand" aria-label="SincroCarga, inicio">
          <img src={logo} alt="Logotipo de SincroCarga" className="site-header__logo" />
          <span className="site-header__brand-name">SincroCarga</span>
        </Link>

        <nav
          ref={navRef}
          id="site-header-nav"
          className={`site-header__nav ${menuOpen ? 'site-header__nav--open' : ''}`}
          aria-label="Navegación principal"
        >
          <Link to="/publicar">Publicar</Link>
          <a href="#matching" onClick={() => setMenuOpen(false)}>Cómo funciona</a>
          <a href="#pagos" onClick={() => setMenuOpen(false)}>Pagos seguros</a>
        </nav>

        <div className="site-header__actions">
          <Button variant="secondary" onClick={() => navigate(session ? homePath : '/login')}>
            {session ? 'Ir a mi panel' : 'Iniciar sesión'}
          </Button>
          {session && <LogoutButton className="site-header__logout" onLogout={onLogout} />}

          <button
            ref={toggleRef}
            type="button"
            className="site-header__toggle"
            aria-expanded={menuOpen}
            aria-controls="site-header-nav"
            aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from './button'
import { acceptApplication, getPublicationApplications } from '../publicaciones/api'

const CURRENCY_FORMAT = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

export default function PublicationApplications({ publicationId }) {
  const navigate = useNavigate()
  const [applications, setApplications] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [retryToken, setRetryToken] = useState(0)
  const [confirmId, setConfirmId] = useState(null)
  const [isAccepting, setIsAccepting] = useState(false)
  const [acceptError, setAcceptError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getPublicationApplications(publicationId, { signal: controller.signal })
      .then((data) => {
        setApplications(data)
        setLoadError('')
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setLoadError(error.message)
      })
    return () => controller.abort()
  }, [publicationId, retryToken])

  const handleAccept = async (applicationId) => {
    setIsAccepting(true)
    setAcceptError('')
    try {
      await acceptApplication(publicationId, applicationId)
      navigate('/pagos')
    } catch (error) {
      setAcceptError(error.message)
      setConfirmId(null)
      setIsAccepting(false)
      setRetryToken((token) => token + 1)
    }
  }

  return (
    <div className="publication-applications" id={`postulaciones-${publicationId}`}>
      <h4>Postulaciones recibidas</h4>
      {acceptError && <p className="publish-field-error" role="alert">{acceptError}</p>}
      {loadError && (
        <div className="publish-error" role="alert">
          <p>{loadError}</p>
          <Button type="button" variant="secondary" onClick={() => setRetryToken((token) => token + 1)}>Reintentar</Button>
        </div>
      )}
      {!applications && !loadError && <p role="status">Cargando postulaciones…</p>}
      {applications?.length === 0 && <p>Aún no has recibido postulaciones para esta carga.</p>}
      {applications?.length > 0 && (
        <ul>
          {applications.map((application) => (
            <li key={application.id}>
              <div className="my-publication__main">
                <strong>{application.transportista}</strong>
                <p>Tarifa propuesta: {CURRENCY_FORMAT.format(application.tarifaPropuesta)}</p>
                {application.comentario && <p>{application.comentario}</p>}
              </div>
              <div className="my-publication__actions">
                {application.estado !== 'Pendiente' && <span className="publication-status">{application.estado}</span>}
                {application.estado === 'Pendiente' && confirmId === application.id && (
                  <>
                    <span>¿Aceptar? Se creará el viaje y se rechazarán las demás postulaciones.</span>
                    <Button type="button" disabled={isAccepting} onClick={() => handleAccept(application.id)}>
                      {isAccepting ? 'Aceptando…' : 'Sí, aceptar'}
                    </Button>
                    <Button type="button" variant="secondary" disabled={isAccepting} onClick={() => setConfirmId(null)}>No</Button>
                  </>
                )}
                {application.estado === 'Pendiente' && confirmId !== application.id && (
                  <Button
                    type="button"
                    disabled={isAccepting}
                    aria-label={`Aceptar la postulación de ${application.transportista}`}
                    onClick={() => setConfirmId(application.id)}
                  >
                    Aceptar
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

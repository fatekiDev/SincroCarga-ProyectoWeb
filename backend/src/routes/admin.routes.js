import { Router } from 'express'
import {
  approveVerification,
  activeJourneys,
  carriers,
  listVerificationRequests,
  rejectVerification,
  reports,
  resolveIncidents,
  summary,
  updateCarrier,
  verificationDetails,
} from '../controllers/admin.controller.js'
import { requireAuth, requireRole } from '../middleware/require-auth.js'

const router = Router()

router.use(requireAuth, requireRole('admin'))
router.get('/resumen', summary)
router.get('/solicitudes', listVerificationRequests)
router.get('/solicitudes/:id', verificationDetails)
router.put('/solicitudes/:id/aprobar', approveVerification)
router.put('/solicitudes/:id/rechazar', rejectVerification)
router.get('/transportistas', carriers)
router.patch('/transportistas/:id', updateCarrier)
router.get('/fletes-activos', activeJourneys)
router.post('/fletes-activos/:id/resolver-problemas', resolveIncidents)
router.get('/reportes', reports)

export default router

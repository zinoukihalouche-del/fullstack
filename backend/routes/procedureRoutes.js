import express from 'express';
import {
    createFdb,
    getFdbs,
    updateFdb,
    approveFdb,
    rejectFdb,
    getProjets,
    getProjetById,
    updateProjet,
    diffuseProjet,
    getProcedures,
    getProcedureById,
    getVersions,
    getProjetVersions,
} from '../controllers/procedureController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// ── FDB routes ──────────────────────────────────────────────
router.get('/fdb', protect, getFdbs);
router.post('/fdb', protect, createFdb);
router.put('/fdb/:id', protect, updateFdb);
router.post('/fdb/:id/approve', protect, approveFdb);
router.post('/fdb/:id/reject', protect, rejectFdb);

// ── Projet Procedure routes ─────────────────────────────────
router.get('/projets', protect, getProjets);
router.get('/projets/:id', protect, getProjetById);
router.put('/projets/:id', protect, updateProjet);
router.post('/projets/:id/diffuse', protect, diffuseProjet);
router.get('/projets/:id/versions', getProjetVersions);

// ── Final Procedure routes ──────────────────────────────────
router.get('/', getProcedures);
router.get('/:id', getProcedureById);

// ── Version history ─────────────────────────────────────────
router.get('/versions/:fdbId', protect, getVersions);

export default router;
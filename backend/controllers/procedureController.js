import { Op } from 'sequelize';
import Fdb from '../models/Fdb.js';
import ProjetProcedure from '../models/ProjetProcedure.js';
import Version from '../models/Version.js';
import Procedure from '../models/Procedure.js';
import User from '../models/User.js';
import ProjetVersion from '../models/ProjetVersion.js';
import { notifyProcedureDiffused, notifyProjectCancelled } from '../services/notificationService.js';

// Normalization functions
const normalizePole = (pole) => String(pole || '').trim().toLocaleLowerCase('fr-FR');
const normalizeRole = (role) => String(role || '').trim().toUpperCase();

const isApprover = (user) =>
    normalizeRole(user?.role) === 'INTERVENANT' || normalizeRole(user?.role) === 'ADMIN';

const isGlobalSupervisor = (user) =>
    normalizeRole(user?.role) === 'ADMIN' &&
    normalizePole(user?.pole) === 'rh' &&
    String(user?.email || '').toLowerCase() === 'admin@test.com';

const canManagePole = (user, pole) => {
    if (isGlobalSupervisor(user)) return true;
    if (!user?.pole || !pole) return true;
    return normalizePole(user.pole) === normalizePole(pole);
};

// ─── FDB ──────────────────────────────────────────────────────

// POST /api/procedures/fdb — create fiche de besoin
export const createFdb = async (req, res) => {
    try {
        const {
            name, description, pole,
            typeDemande, responsableId, user, due_date
        } = req.body;

        const reference = `REF-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`;

        const fdb = await Fdb.create({
            name, description, pole,

            typeDemande: typeDemande || 'Création',
            responsableId: responsableId || user?.id,
            userId: user?.id, // Track who created the fiche
            userEmail: user?.email,
            userRole: user?.role,
            due_date: due_date || null,
            reference
        });

        res.status(201).json({ status: 'success', data: fdb });
    } catch (error) {
        res.status(400).json({ status: 'error', message: error.message });
    }
};

// GET /api/procedures/fdb — get all pending fdb
export const getFdbs = async (req, res) => {
    try {
        const whereClause = { status: 'PENDING' };
        // Allow INTERVENANT to see only their pole; also allow ADMINs who are scoped to a pole
        // Each ADMIN/INTERVENANT sees only requests from their pole.
        // The designated RH administrator sees requests from every pole.
        if (isApprover(req.user) && !isGlobalSupervisor(req.user) && req.user?.pole) {
            const actorPole = normalizePole(req.user.pole);
            const matchingFdbs = await Fdb.findAll({
                where: whereClause,
                include: [
                    { model: User, as: 'creator', attributes: ['id', 'nom', 'prenom', 'email'] },
                    { model: User, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'email'] }
                ],
                order: [['createdAt', 'DESC']],
            });

            const filtered = matchingFdbs.filter((item) => normalizePole(item.pole) === actorPole);
            const formattedFiltered = filtered.map(r => ({
                id: r.id,
                name: r.name,
                description: r.description,
                pole: r.pole,
                status: r.status,
                typeDemande: r.typeDemande,
                responsableId: r.responsableId,
                creator: r.creator,
                createdAt: r.createdAt,
                due_date: r.due_date,
                reference: r.reference,
                user: r.creator || r.responsable || { email: r.userEmail, role: r.userRole }
            }));
            return res.status(200).json({ status: 'success', data: formattedFiltered });
        }

        if (isApprover(req.user) && !req.user?.pole && !isGlobalSupervisor(req.user)) {
            return res.status(200).json({ status: 'success', data: [] });
        }

        const fdbs = await Fdb.findAll({
            where: whereClause,
            include: [
                { model: User, as: 'creator', attributes: ['id', 'nom', 'prenom', 'email'] },
                { model: User, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'email'] }
            ],
            order: [['createdAt', 'DESC']],
        });

        const formatted = fdbs.map(r => ({
            id: r.id,
            name: r.name,
            description: r.description,
            pole: r.pole,

            status: r.status,
            typeDemande: r.typeDemande,
            responsableId: r.responsableId,
            creator: r.creator,
            createdAt: r.createdAt,
            due_date: r.due_date,
            user: r.creator || r.responsable || { 
                email: r.userEmail, 
                role: r.userRole
            },
        }));

        res.status(200).json({ status: 'success', data: formatted });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// PUT /api/procedures/fdb/:id — edit fdb (saves old version first)
export const updateFdb = async (req, res) => {
    try {
        const { id } = req.params;
        const fdb = await Fdb.findByPk(id);

        if (!fdb)
            return res.status(404).json({ status: 'error', message: 'Fiche non trouvée' });

        // Save old version before editing
        await Version.create({
            fdbId: id,
            snapshot: fdb.toJSON(),
            editedBy: req.body.editedBy || 'unknown',
        });

        await fdb.update(req.body);
        res.status(200).json({ status: 'success', data: fdb });
    } catch (error) {
        res.status(400).json({ status: 'error', message: error.message });
    }
};

// POST /api/procedures/fdb/:id/approve — approve fdb → create projet_procedure
export const approveFdb = async (req, res) => {
    try {
        const { id } = req.params;
        const { user } = req.body;

        const fdb = await Fdb.findByPk(id);
        if (!fdb)
            return res.status(404).json({ status: 'error', message: 'Fiche non trouvée' });

        // Authorization: only INTERVENANT or ADMIN users can approve.
        // If the approver is an ADMIN scoped to a pole, restrict approval to that pole.
        const requester = req.user;
        if (!isApprover(requester)) {
            return res.status(403).json({ status: 'error', message: 'Non autorisé pour ce rôle' });
        }
        if (!canManagePole(requester, fdb.pole)) {
            return res.status(403).json({ status: 'error', message: 'Non autorisé pour ce pôle' });
        }

        // Update fdb status
        await fdb.update({ status: 'APPROVED', approvedAt: new Date() });

        // Create projet_procedure from fdb
        const projet = await ProjetProcedure.create({
            fdbId: fdb.id,
            name: fdb.name,
            description: fdb.description,
            pole: fdb.pole,

            typeDemande: fdb.typeDemande,
            responsableId: user?.id,
            due_date: fdb.due_date,
            reference: fdb.reference,
            approvedBy: user?.email,
            status: 'ACTIVE',
            phase: 'Réception de la Fiche de besoin validé',
            progress: 5,
        });

        // Create initial ProjetVersion history entry
        await ProjetVersion.create({
            projetId: projet.id,
            phase: projet.phase,
            progress: projet.progress,
            status: projet.status,
            updatedBy: user?.prenom && user?.nom ? `${user.prenom} ${user.nom}` : 'System'
        });

        res.status(200).json({ status: 'success', data: projet });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// POST /api/procedures/fdb/:id/reject
export const rejectFdb = async (req, res) => {
    try {
        const { id } = req.params;
        const fdb = await Fdb.findByPk(id);

        if (!fdb)
            return res.status(404).json({ status: 'error', message: 'Fiche non trouvée' });

        // Authorization: only INTERVENANT or ADMIN users can reject.
        const requester = req.user;
        if (!isApprover(requester)) {
            return res.status(403).json({ status: 'error', message: 'Non autorisé pour ce rôle' });
        }
        if (!canManagePole(requester, fdb.pole)) {
            return res.status(403).json({ status: 'error', message: 'Non autorisé pour ce pôle' });
        }

        await fdb.update({ status: 'REJECTED', rejectedAt: new Date() });
        res.status(200).json({ status: 'success', message: 'Fiche rejetée' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// ─── PROJET PROCEDURE ─────────────────────────────────────────

// GET /api/procedures/projets — get all active projects
export const getProjets = async (req, res) => {
    try {
        const whereClause = { status: { [Op.in]: ['ACTIVE', 'PLANNING', 'STAND_BY', 'COMPLETED'] } };
        // INTERVENANT and pole-scoped ADMINs should only see projects for their pole.
        if (isApprover(req.user) && !isGlobalSupervisor(req.user) && req.user?.pole) {
            const actorPole = normalizePole(req.user.pole);
            const matchingProjects = await ProjetProcedure.findAll({
                where: whereClause,
                include: [
                    { model: User, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'email'] },
                    {
                        model: Fdb, as: 'fdb',
                        include: [{ model: User, as: 'creator', attributes: ['id', 'nom', 'prenom', 'email'] }]
                    }
                ],
                order: [['createdAt', 'DESC']],
            });

            const filtered = matchingProjects
                .filter((project) => normalizePole(project.pole) === actorPole)
                .map(p => ({ ...p.toJSON(), user: p.responsable, creator: p.fdb?.creator || null }));

            return res.status(200).json({ status: 'success', data: filtered });
        }

        const projets = await ProjetProcedure.findAll({
            where: whereClause,
            include: [
                { model: User, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'email'] },
                { 
                    model: Fdb, as: 'fdb',
                    include: [{ model: User, as: 'creator', attributes: ['id', 'nom', 'prenom', 'email'] }]
                }
            ],
            order: [['createdAt', 'DESC']],
        });

        const formatted = projets.map(p => ({
            ...p.toJSON(),
            user: p.responsable,
            creator: p.fdb?.creator || null
        }));

        res.status(200).json({ status: 'success', data: formatted });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// GET /api/procedures/projets/:id — get single project
export const getProjetById = async (req, res) => {
    try {
        const { id } = req.params;
        const projet = await ProjetProcedure.findByPk(id, {
            include: [{ model: User, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'email'] }]
        });

        if (!projet) {
            return res.status(404).json({ status: 'error', message: 'Projet non trouvé' });
        }

        const formatted = {
            ...projet.toJSON(),
            user: projet.responsable
        };

        res.status(200).json({ status: 'success', data: formatted });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// PUT /api/procedures/projets/:id — update project (phase, progress, status)
export const updateProjet = async (req, res) => {
    try {
        const { id } = req.params;
        const projet = await ProjetProcedure.findByPk(id);

        if (!projet)
            return res.status(404).json({ status: 'error', message: 'Projet non trouvé' });

        const previousStatus = projet.status;
        await projet.update(req.body);

        // Get user for the name
        let updaterName = 'System';
        if (req.user?.id) {
            const u = await User.findByPk(req.user.id);
            if (u) updaterName = `${u.prenom} ${u.nom}`;
        } else if (req.body.updatedBy) {
            updaterName = req.body.updatedBy;
        }

        // Record history in ProjetVersion
        await ProjetVersion.create({
            projetId: projet.id,
            phase: projet.phase,
            progress: projet.progress,
            status: projet.status,
            updatedBy: updaterName
        });

        // Send notification if project was cancelled
        if (req.body.status === 'CANCELLED' && previousStatus !== 'CANCELLED') {
            await notifyProjectCancelled(projet);
        }

        res.status(200).json({ status: 'success', data: projet });
    } catch (error) {
        res.status(400).json({ status: 'error', message: error.message });
    }
};

// POST /api/procedures/projets/:id/diffuse — publish → create procedure
export const diffuseProjet = async (req, res) => {
    try {
        const { id } = req.params;
        const { user } = req.body;

        const projet = await ProjetProcedure.findByPk(id);
        if (!projet)
            return res.status(404).json({ status: 'error', message: 'Projet non trouvé' });

        if (projet.progress < 100)
            return res.status(400).json({ status: 'error', message: 'Le projet doit être à 100% avant diffusion' });

        // Create final procedure
        const procedure = await Procedure.create({
            projetId: projet.id,
            name: projet.name,
            description: projet.description,
            pole: projet.pole,

            typeDemande: projet.typeDemande,
            responsableId: projet.responsableId,
            reference: projet.reference,
            completedAt: projet.completedAt,
            diffusedBy: user?.email,
            diffusedAt: new Date(),
        });

        // Mark project as completed
        await projet.update({ status: 'DIFFUSED', diffusedAt: new Date() });

        // 4. Trigger Notification Email
        // This is done asynchronously to not block the response
        notifyProcedureDiffused(procedure, projet).catch(err => {
            console.error('Notification error:', err);
        });

        res.status(200).json({ status: 'success', data: procedure });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// ─── FINAL PROCEDURES ─────────────────────────────────────────

// GET /api/procedures — get all published procedures
export const getProcedures = async (req, res) => {
    try {
        const procedures = await Procedure.findAll({
            include: [
                { model: User, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'email'] },
                { 
                    model: ProjetProcedure, as: 'projet',
                    include: [{
                        model: Fdb, as: 'fdb',
                        include: [{ model: User, as: 'creator', attributes: ['id', 'nom', 'prenom', 'email'] }]
                    }]
                }
            ],
            order: [['diffusedAt', 'DESC']],
        });

        const formatted = procedures.map(p => ({
            ...p.toJSON(),
            user: p.responsable,
            creator: p.projet?.fdb?.creator || null
        }));
        res.status(200).json({ status: 'success', data: formatted });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// GET /api/procedures/:id — get single published procedure
export const getProcedureById = async (req, res) => {
    try {
        const { id } = req.params;
        const procedure = await Procedure.findByPk(id, {
            include: [{ model: User, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'email'] }]
        });

        if (!procedure) {
            return res.status(404).json({ status: 'error', message: 'Procédure non trouvée' });
        }

        const formatted = {
            ...procedure.toJSON(),
            user: procedure.responsable
        };

        res.status(200).json({ status: 'success', data: formatted });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// GET /api/procedures/versions/:fdbId — get version history
export const getVersions = async (req, res) => {
    try {
        const { fdbId } = req.params;
        const versions = await Version.findAll({
            where: { fdbId },
            order: [['createdAt', 'DESC']],
        });
        res.status(200).json({ status: 'success', data: versions });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// GET /api/procedures/projets/:id/versions — get phase history of a project
export const getProjetVersions = async (req, res) => {
    try {
        const { id } = req.params;
        const versions = await ProjetVersion.findAll({
            where: { projetId: id },
            order: [['createdAt', 'DESC']],
        });
        res.status(200).json({ status: 'success', data: versions });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};
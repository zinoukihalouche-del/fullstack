import { sendEmail } from './emailService.js';
import NotificationLog from '../models/NotificationLog.js';
import User from '../models/User.js';
import Fdb from '../models/Fdb.js';

export const notifyProcedureDiffused = async (procedure, project) => {
    try {
        // Get the creator of the original FDB only
        if (!project.fdbId) return;

        const fdb = await Fdb.findByPk(project.fdbId);
        if (!fdb || !fdb.userId) return;

        const creator = await User.findByPk(fdb.userId);
        if (!creator || !creator.email) return;

        const subject = `Votre procédure a été diffusée : ${procedure.name}`;
        const content = `
            <div style="font-family: sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #2563eb;">Votre Procédure est Disponible</h2>
                <p>Bonjour ${creator.prenom} ${creator.nom},</p>
                <p>Votre procédure <strong>"${procedure.name}"</strong> (Réf: ${procedure.reference}) a été finalisée et est désormais disponible sur le portail.</p>
                <ul>
                    <li><strong>Pôle :</strong> ${procedure.pole || 'N/A'}</li>
                    <li><strong>Type :</strong> ${procedure.typeDemande || 'N/A'}</li>
                    <li><strong>Date de diffusion :</strong> ${new Date(procedure.diffusedAt).toLocaleDateString()}</li>
                </ul>
                <p>Vous pouvez la consulter dès maintenant dans votre espace personnel.</p>
                <br>
                <p style="font-size: 0.8em; color: #666;">Ceci est un message automatique, merci de ne pas y répondre.</p>
            </div>
        `;

        // Send email and log it
        await sendEmail(creator.email, subject, content);
        await NotificationLog.create({
            type: 'PROCEDURE_DIFFUSED',
            recipientEmail: creator.email,
            subject,
            content,
            relatedEntityId: procedure.id,
        });

    } catch (error) {
        console.error('Error in notification service:', error);
    }
};

export const notifyProjectCancelled = async (projet) => {
    try {
        // Get the creator of the original FDB
        if (!projet.fdbId) return;

        const fdb = await Fdb.findByPk(projet.fdbId);
        if (!fdb || !fdb.userId) return;

        const creator = await User.findByPk(fdb.userId);
        if (!creator || !creator.email) return;

        const subject = `Votre procédure a été annulée : ${projet.name}`;
        const content = `
            <div style="font-family: sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #dc2626;">Votre Procédure a été Annulée</h2>
                <p>Bonjour ${creator.prenom} ${creator.nom},</p>
                <p>Votre procédure <strong>"${projet.name}"</strong> (Réf: ${projet.reference}) a été annulée.</p>
                <ul>
                    <li><strong>Pôle :</strong> ${projet.pole || 'N/A'}</li>
                    <li><strong>Type :</strong> ${projet.typeDemande || 'N/A'}</li>
                    <li><strong>Date d'annulation :</strong> ${new Date().toLocaleDateString()}</li>
                </ul>
                <p>Pour plus d'informations, veuillez contacter l'administrateur.</p>
                <br>
                <p style="font-size: 0.8em; color: #666;">Ceci est un message automatique, merci de ne pas y répondre.</p>
            </div>
        `;

        // Send email and log it
        await sendEmail(creator.email, subject, content);
        await NotificationLog.create({
            type: 'PROJECT_CANCELLED',
            recipientEmail: creator.email,
            subject,
            content,
            relatedEntityId: projet.id,
        });

    } catch (error) {
        console.error('Error in project cancellation notification:', error);
    }
};
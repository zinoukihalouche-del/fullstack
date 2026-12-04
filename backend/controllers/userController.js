import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ─── S'authentifier ────────────────────────────────────────────
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // ✅ Sequelize findOne — not destructured
        const user = await User.findOne({ where: { email } });

        if (!user)
            return res.status(401).json({ status: 'error', message: 'Utilisateur introuvable' });

        const isMatch = await bcrypt.compare(password, user.motDePasse);
        if (!isMatch)
            return res.status(401).json({ status: 'error', message: 'Mot de passe incorrect' });

        const token = jwt.sign(
            { id: user.id, role: user.role, pole: user.pole },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            status: 'success',
            token,
            user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role, pole: user.pole },
        });

    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// ─── Créer un utilisateur ──────────────────────────────────────
export const register = async (req, res) => {
    try {
        const { nom, prenom, email, motDePasse, role, pole } = req.body;

        const exists = await User.findOne({ where: { email } });
        if (exists)
            return res.status(400).json({ status: 'error', message: 'Email déjà utilisé' });

        const hashed = await bcrypt.hash(motDePasse, 10);
        const user = await User.create({ nom, prenom, email, motDePasse: hashed, role, pole });

        res.status(201).json({
            status: 'success',
            user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role, pole: user.pole },
        });

    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// ─── Lister tous les utilisateurs ─────────────────────────────
export const getUsers = async (req, res) => {
    try {
        const where = {};

        if (req.query.poleOnly === 'true') {
            const currentUser = await User.findByPk(req.user.id, { attributes: ['pole'] });
            if (!currentUser?.pole) {
                return res.status(200).json({ status: 'success', data: [] });
            }
            where.pole = currentUser.pole;
        } else if (req.user?.role === 'INTERVENANT' && req.user?.pole) {
            // Existing user-management compatibility for intervenants
            where.pole = req.user.pole;
        }

        const users = await User.findAll({
            where,
            attributes: ['id', 'nom', 'prenom', 'email', 'role', 'pole', 'createdAt']
        });
        res.status(200).json({ status: 'success', data: users });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// ─── Modifier un utilisateur ───────────────────────────────────
export const updateUser = async (req, res) => {
    try {
        const { nom, prenom, email, role, pole } = req.body;
        const user = await User.findByPk(req.params.id);

        if (!user)
            return res.status(404).json({ status: 'error', message: 'Utilisateur non trouvé' });

        await user.update({ nom, prenom, email, role, pole });
        res.status(200).json({ status: 'success', data: user });

    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// ─── Modifier son profil ───────────────────────────────────────
export const updateProfile = async (req, res) => {
    try {
        const { nom, prenom, pole } = req.body;
        const user = await User.findByPk(req.user.id);

        if (!user)
            return res.status(404).json({ status: 'error', message: 'Utilisateur non trouvé' });

        await user.update({ nom, prenom, pole });
        res.status(200).json({ status: 'success', data: user });

    } catch (error) {
        res.status(400).json({ status: 'error', message: error.message });
    }
};

// ─── Changer mot de passe ──────────────────────────────────────
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findByPk(req.user.id);

        if (!user)
            return res.status(404).json({ status: 'error', message: 'Utilisateur non trouvé' });

        const isMatch = await bcrypt.compare(currentPassword, user.motDePasse);
        if (!isMatch)
            return res.status(401).json({ status: 'error', message: 'Mot de passe actuel incorrect' });

        user.motDePasse = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.status(200).json({ status: 'success', message: 'Mot de passe modifié avec succès' });

    } catch (error) {
        res.status(400).json({ status: 'error', message: error.message });
    }
};

// @route PUT /api/users/:id/reset-password
export const adminResetPassword = async (req, res) => {
    try {
        const { newPassword } = req.body;
        const user = await User.findByPk(req.params.id);

        if (!user)
            return res.status(404).json({ status: 'error', message: 'Utilisateur non trouvé' });

        user.motDePasse = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.status(200).json({ status: 'success', message: 'Mot de passe réinitialisé avec succès' });

    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};


export const deleteUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user)
            return res.status(404).json({ status: 'error', message: 'Utilisateur non trouvé' });

        await user.destroy();
        res.status(200).json({ status: 'success', message: 'Utilisateur supprimé' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};
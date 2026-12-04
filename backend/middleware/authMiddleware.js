import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protect = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token)
        return res.status(401).json({ status: 'error', message: 'Non autorisé, token manquant' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const currentUser = await User.findByPk(decoded.id, {
            attributes: ['id', 'email', 'role', 'pole']
        });

        if (!currentUser) {
            return res.status(401).json({ status: 'error', message: 'Utilisateur introuvable' });
        }

        req.user = {
            id: currentUser.id,
            email: currentUser.email,
            role: currentUser.role,
            pole: currentUser.pole,
        };
        next();
    } catch {
        return res.status(401).json({ status: 'error', message: 'Token invalide ou expiré' });
    }
};

export default protect;
import ContactMessage from '../models/ContactMessage.js';

export const submitMessage = async (req, res) => {
    try {
        const { nom, prenom, email, phone, objet, message } = req.body;

        if (!nom || !prenom || !email || !objet || !message) {
            return res.status(400).json({ message: "Veuillez remplir tous les champs obligatoires." });
        }

        const newMessage = await ContactMessage.create({
            nom,
            prenom,
            email,
            phone,
            objet,
            message
        });

        res.status(201).json({ message: "Message envoyé avec succès", data: newMessage });
    } catch (error) {
        console.error("Error in submitMessage:", error);
        res.status(500).json({ message: "Erreur lors de l'envoi du message." });
    }
};

export const getMessages = async (req, res) => {
    try {
        const messages = await ContactMessage.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(messages);
    } catch (error) {
        console.error("Error in getMessages:", error);
        res.status(500).json({ message: "Erreur lors de la récupération des messages." });
    }
};

export const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const message = await ContactMessage.findByPk(id);
        
        if (!message) {
            return res.status(404).json({ message: "Message introuvable." });
        }

        message.isRead = true;
        await message.save();

        res.status(200).json({ message: "Message marqué comme lu.", data: message });
    } catch (error) {
        console.error("Error in markAsRead:", error);
        res.status(500).json({ message: "Erreur lors de la mise à jour." });
    }
};

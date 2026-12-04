import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Procedure = sequelize.define('Procedure', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        collation: 'utf8mb4_bin',
    },
    projetId: {
        type: DataTypes.UUID,
        allowNull: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    pole: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    typeDemande: {
        type: DataTypes.ENUM('Création', 'Modification', 'Annulation'),
        defaultValue: 'Création',
    },
    responsableId: {
        type: DataTypes.CHAR(36),
        allowNull: true,
        collation: 'utf8mb4_bin',
    },
    completedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    diffusedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    reference: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: 'reference_unique'
    },
}, {
    tableName: 'procedure',
    quoteIdentifiers: true,
    timestamps: true,
    updatedAt: false,
});

export default Procedure;
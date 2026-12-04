import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Fdb = sequelize.define('Fdb', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        collation: 'utf8mb4_bin',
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
    status: {
        type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        defaultValue: 'PENDING',
    },
    responsableId: {
        type: DataTypes.CHAR(36),
        allowNull: true,
        collation: 'utf8mb4_bin',
    },
    diffusedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    approvedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    rejectedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    due_date: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    reference: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: 'reference_unique'
    },
    userId: {
        type: DataTypes.CHAR(36),
        allowNull: true,
        collation: 'utf8mb4_bin',
    },
}, {
    tableName: 'fdb',
    timestamps: true,
    updatedAt: false,
});

export default Fdb;
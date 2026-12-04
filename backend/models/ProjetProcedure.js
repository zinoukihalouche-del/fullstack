/**
 * ProjetProcedure model represents the internal project phase of an approved FDB.
 *
 * Approved requests are converted into projects that can progress through phases,
 * update progress, and eventually be diffused as final procedures.
 */
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ProjetProcedure = sequelize.define('ProjetProcedure', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        collation: 'utf8mb4_bin',
    },
    fdbId: {
        type: DataTypes.UUID,
        allowNull: true, // reference to original fiche de besoin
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
        type: DataTypes.ENUM('PLANNING', 'ACTIVE', 'STAND_BY', 'COMPLETED', 'CANCELLED', 'DIFFUSED'),
        defaultValue: 'ACTIVE',
    },
    phase: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    progress: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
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
    due_date: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    reference: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: 'reference_unique'
    },
}, {
    tableName: 'projet_procedure',
    timestamps: true,
});

export default ProjetProcedure;
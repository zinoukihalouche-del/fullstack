import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ProjetVersion = sequelize.define('ProjetVersion', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        collation: 'utf8mb4_bin',
    },
    projetId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    phase: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    progress: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    status: {
        // ✅ Removed duplicate — keeping the ENUM version which matches your DB
        type: DataTypes.ENUM('PLANNING', 'ACTIVE', 'STAND_BY', 'COMPLETED', 'CANCELLED', 'DIFFUSED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
    },
    updatedBy: {
        type: DataTypes.STRING,
        allowNull: true,
    }
}, {
    tableName: 'projet_version',
    timestamps: true,
    createdAt: 'createdAt',  // ✅ maps to existing column
    updatedAt: false,        // ✅ disables updatedAt — column doesn't exist in DB
});

export default ProjetVersion;
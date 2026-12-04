import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Version = sequelize.define('Version', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    fdbId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    snapshot: {
        type: DataTypes.JSON,
        allowNull: false,
    },
}, {
    tableName: 'version',
    timestamps: true,
    updatedAt: false
});

export default Version; 
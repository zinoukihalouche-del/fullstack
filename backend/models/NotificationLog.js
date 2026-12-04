import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const NotificationLog = sequelize.define('NotificationLog', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    recipientEmail: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    subject: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    relatedEntityId: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    tableName: 'notification',
    timestamps: true,
    updatedAt: false
});

export default NotificationLog;
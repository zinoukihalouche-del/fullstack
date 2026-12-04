import User from './User.js';
import Fdb from './Fdb.js';
import ProjetProcedure from './ProjetProcedure.js';
import Procedure from './Procedure.js';

const setupAssociations = () => {
    // Fdb associations
    Fdb.belongsTo(User, { foreignKey: 'userId', as: 'creator' });
    User.hasMany(Fdb, { foreignKey: 'userId', as: 'createdFdbs' });
    Fdb.belongsTo(User, { foreignKey: 'responsableId', as: 'responsable' });
    User.hasMany(Fdb, { foreignKey: 'responsableId', as: 'fdbResponsable' });

    // ProjetProcedure associations
    ProjetProcedure.belongsTo(User, { foreignKey: 'responsableId', as: 'responsable' });
    User.hasMany(ProjetProcedure, { foreignKey: 'responsableId' });
    ProjetProcedure.belongsTo(Fdb, { foreignKey: 'fdbId', as: 'fdb' });
    Fdb.hasOne(ProjetProcedure, { foreignKey: 'fdbId' });

    // Procedure associations
    Procedure.belongsTo(User, { foreignKey: 'responsableId', as: 'responsable' });
    User.hasMany(Procedure, { foreignKey: 'responsableId' });
    Procedure.belongsTo(ProjetProcedure, { foreignKey: 'projetId', as: 'projet' });
    ProjetProcedure.hasOne(Procedure, { foreignKey: 'projetId' });
};

export default setupAssociations;
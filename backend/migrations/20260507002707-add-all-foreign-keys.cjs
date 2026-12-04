'use strict';

module.exports = {
  up: async (queryInterface) => {

    // 1. fdb → users
    await queryInterface.addConstraint('fdb', {
      fields: ['userId'],
      type: 'foreign key',
      name: 'fk_fdb_user',
      references: { table: 'users', field: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    });

    // 2. projet_procedure → fdb
    await queryInterface.addConstraint('projet_procedure', {
      fields: ['fdbId'],
      type: 'foreign key',
      name: 'fk_projet_procedure_fdb',
      references: { table: 'fdb', field: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    });

    // 3. procedure → projet_procedure
    await queryInterface.addConstraint('procedure', {
      fields: ['projetId'],
      type: 'foreign key',
      name: 'fk_procedure_projet',
      references: { table: 'projet_procedure', field: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    });

    // 4. version → fdb
    await queryInterface.addConstraint('version', {
      fields: ['fdbId'],
      type: 'foreign key',
      name: 'fk_version_fdb',
      references: { table: 'fdb', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

  },

  down: async (queryInterface) => {
    await queryInterface.removeConstraint('fdb', 'fk_fdb_user');
    await queryInterface.removeConstraint('projet_procedure', 'fk_projet_procedure_fdb');
    await queryInterface.removeConstraint('procedure', 'fk_procedure_projet');
    await queryInterface.removeConstraint('version', 'fk_version_fdb');
  }
};
'use strict';

module.exports = {
  up: async (queryInterface) => {

    // FDB TABLE
    const fdbIndexes = await queryInterface.showIndex('fdb');
    for (const index of fdbIndexes) {
      if (/^reference_\d+$/.test(index.name)) {
        await queryInterface.removeIndex('fdb', index.name);
      }
    }

    // PROCEDURE TABLE
    const procIndexes = await queryInterface.showIndex('procedure');
    for (const index of procIndexes) {
      if (/^reference_\d+$/.test(index.name)) {
        await queryInterface.removeIndex('procedure', index.name);
      }
    }

    // PROJET_PROCEDURE TABLE
    const ppIndexes = await queryInterface.showIndex('projet_procedure');
    for (const index of ppIndexes) {
      if (/^reference_\d+$/.test(index.name)) {
        await queryInterface.removeIndex('projet_procedure', index.name);
      }
    }

  },

  down: async () => { }
};
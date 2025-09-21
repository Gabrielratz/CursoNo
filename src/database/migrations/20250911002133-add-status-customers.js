"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("customers", "status", {
      type: Sequelize.ENUM("ACTIVE", "ARCHIVED"),
      allowNull: false,
      defaultValue: "ACTIVE",
    });
  },

  async down(queryInterface) {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeColumn("customers", "status", { transaction });

      // O nome do ENUM criado automaticamente será "enum_customers_status"
      await queryInterface.sequelize.query(
        'DROP TYPE IF EXISTS "enum_customers_status";',
        { transaction }
      );
    });
  },
};

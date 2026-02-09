"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Seed Users
    await queryInterface.bulkInsert(
      "users",
      [
        {
          nama: "Administrator",
          email: "admin@admin.com",
          password:
            "$2b$10$ZXdhAfdlP2O8lG/$2a$10$Bl6tfciofcfd7KI5atsrQOl54Dwfh2BQikpyFOuxz4Xsg7xukdBmq",
          // admin123
          role: "admin",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          nama: "Staff",
          email: "staff@example.com",
          password:
            "$2b$10$IONOzI/KKghKyCIZyUnMs.pLz3j0S0StOWf1OVH/vj/.gF21gSWV.",
          role: "staff",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          nama: "User Test",
          email: "user@example.com",
          password:
            "$2b$10$uT4BDEyRzUCeFK2DHxj0HeecmTyEA4llp129YU1PhYaEzVYZvT5Pe",
          // user123
          role: "user",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {},
    );

    // 2. Seed Rooms
    await queryInterface.bulkInsert(
      "rooms",
      [
        {
          type_name: "Deluxe Ocean View",
          description: "Kamar mewah dengan pemandangan laut",
          image_url:
            "https://via.placeholder.com/300x200?text=Deluxe+Ocean+View",
          price_per_night: 500000,
          bed_type: "double",
          has_ac: true,
          has_fan: true,
          total_rooms: 5,
          created_by: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          type_name: "Standard City View",
          description: "Kamar standar yang nyaman di pusat kota",
          image_url:
            "https://via.placeholder.com/300x200?text=Standard+City+View",
          price_per_night: 300000,
          bed_type: "single",
          has_ac: true,
          has_fan: false,
          total_rooms: 10,
          created_by: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          type_name: "Budget Room",
          description: "Kamar hemat untuk backpacker",
          image_url: "https://via.placeholder.com/300x200?text=Budget+Room",
          price_per_night: 150000,
          bed_type: "single",
          has_ac: false,
          has_fan: true,
          total_rooms: 15,
          created_by: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {},
    );
  },

  async down(queryInterface, Sequelize) {
    // Drop foreign key checks to allow truncation if needed, or just delete in order
    await queryInterface.sequelize.query("SET FOREIGN_KEY_CHECKS = 0");
    await queryInterface.sequelize.query("TRUNCATE TABLE rooms");
    await queryInterface.sequelize.query("TRUNCATE TABLE users");
    await queryInterface.sequelize.query("SET FOREIGN_KEY_CHECKS = 1");
  },
};

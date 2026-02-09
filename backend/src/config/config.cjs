require("dotenv").config();

module.exports = {
  database: {
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || null,
    database: process.env.DB_NAME || "backend_ujikom_prod",
  },
  jwt: {
    expires_in: process.env.JWT_EXPIRES_IN || "24h",
    secret: process.env.JWT_SECRET || "",
  },
  dialect: "mysql",

};

import mysql2 from "mysql2/promise";
import config from "./config.cjs";

const db = mysql2.createPool({
  host: config.database.host,
  user: config.database.user,
  password: config.database.password,
  database: config.database.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default db;

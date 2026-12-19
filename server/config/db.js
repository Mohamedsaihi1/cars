import "dotenv/config";
import { Sequelize } from "sequelize";

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    logging: false,
    // MySQL 8 (caching_sha2_password) on localhost: lets the driver fetch the server's key.
    dialectOptions: { allowPublicKeyRetrieval: true },
  },
);

export default sequelize;

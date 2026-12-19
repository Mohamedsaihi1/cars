import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Car = sequelize.define("Car", {
  model: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true,
  },
  color: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fuel: {
    type: DataTypes.STRING, // Essence, Diesel, Hybride, Électrique
    allowNull: true,
  },
  transmission: {
    type: DataTypes.STRING, // Manuelle, Automatique
    allowNull: true,
  },
  mileage: {
    type: DataTypes.INTEGER, // km
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Optional custom image (pasted URL or uploaded file).
  // When empty, the page shows a picture from the car image API.
  imageUrl: {
    type: DataTypes.STRING(1000),
    allowNull: true,
  },
});

export default Car;

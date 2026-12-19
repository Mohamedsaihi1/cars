import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Brand = sequelize.define("Brand", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  country: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

export default Brand;

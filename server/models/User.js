import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// An account that can log in and manage cars, brands and messages.
// The password column holds a bcrypt hash, never the plain password.
const User = sequelize.define(
  "User",
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    // "admin" manages brands and reads contact messages; "user" manages only their own cars.
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "user",
    },
  },
  {
    // Leave the hash out of every query unless a scope asks for it.
    defaultScope: { attributes: { exclude: ["password"] } },
    scopes: { withPassword: { attributes: { include: ["password"] } } },
  },
);

export default User;

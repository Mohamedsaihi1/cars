import "dotenv/config";
import express from "express";
import cors from "cors";
import sequelize from "./config/db.js";
import "./models/index.js";
import brandRoutes from "./routes/brandRoutes.js";
import carRoutes from "./routes/carRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { seedIfEmpty, seedUsersIfEmpty } from "./seed.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads")); // uploaded car images

app.get("/", (request, response) => {
  response.json({ message: "Server is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/contacts", contactRoutes);

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in server/.env");
    }
    await sequelize.authenticate();
    console.log("Database connection established.");
    await sequelize.sync({ alter: true }); // creates tables and adds new columns
    console.log("Database tables synchronized.");
    await seedIfEmpty();
    await seedUsersIfEmpty();
    // Express 5 passes listen errors (e.g. port already in use) to this callback.
    app.listen(port, (error) => {
      if (error) {
        console.error(
          error.code === "EADDRINUSE"
            ? `Port ${port} is already in use. Stop the other server or change PORT in .env.`
            : `Unable to start server: ${error.message}`,
        );
        process.exitCode = 1;
        return;
      }
      console.log(`Server is listening on port ${port}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exitCode = 1;
  }
};

startServer();

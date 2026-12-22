import { Router } from "express";
import {
  createCar,
  deleteCar,
  getAllCars,
  getCarById,
  getMyCars,
  updateCar,
} from "../controller/carController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", getAllCars);
router.get("/mine", requireAuth, getMyCars);
router.get("/:id", getCarById);
router.post("/", requireAuth, createCar);
router.put("/:id", requireAuth, updateCar);
router.delete("/:id", requireAuth, deleteCar);

export default router;

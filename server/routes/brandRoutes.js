import { Router } from "express";
import {
  createBrand,
  deleteBrand,
  getAllBrands,
  getBrandById,
  updateBrand,
} from "../controller/brandController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", getAllBrands);
router.get("/:id", getBrandById);
router.post("/", requireAuth, requireAdmin, createBrand);
router.put("/:id", requireAuth, requireAdmin, updateBrand);
router.delete("/:id", requireAuth, requireAdmin, deleteBrand);

export default router;

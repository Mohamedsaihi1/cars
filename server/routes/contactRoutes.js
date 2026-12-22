import { Router } from "express";
import { createContact, deleteContact, getAllContacts } from "../controller/contactController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, requireAdmin, getAllContacts);
router.post("/", createContact);
router.delete("/:id", requireAuth, requireAdmin, deleteContact);

export default router;

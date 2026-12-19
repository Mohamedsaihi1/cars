import { Router } from "express";
import { createContact, deleteContact, getAllContacts } from "../controller/contactController.js";

const router = Router();

router.get("/", getAllContacts);
router.post("/", createContact);
router.delete("/:id", deleteContact);

export default router;

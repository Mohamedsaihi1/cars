import { Contact } from "../models/index.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// READ all — newest first
export const getAllContacts = async (request, response) => {
  try {
    const contacts = await Contact.findAll({ order: [["createdAt", "DESC"]] });
    return response.status(200).json(contacts);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// CREATE — name, email and message are required
export const createContact = async (request, response) => {
  try {
    const trim = (value) => (typeof value === "string" ? value.trim() : "");
    const data = {
      name: trim(request.body.name),
      email: trim(request.body.email),
      phone: trim(request.body.phone) || null,
      subject: trim(request.body.subject) || null,
      message: trim(request.body.message),
    };
    if (!data.name || !data.email || !data.message) {
      return response.status(400).json({ message: "Name, email and message are required" });
    }
    if (!EMAIL.test(data.email)) {
      return response.status(400).json({ message: "Invalid email" });
    }
    const contact = await Contact.create(data);
    return response.status(201).json(contact);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// DELETE
export const deleteContact = async (request, response) => {
  try {
    const contact = await Contact.findByPk(request.params.id);
    if (!contact) {
      return response.status(404).json({ message: "Message not found" });
    }
    await contact.destroy();
    return response.status(200).json({ message: "Message deleted successfully" });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

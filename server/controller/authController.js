import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role });

const signToken = (user) =>
  jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

// REGISTER — name, email and password (6+ characters) are required
export const register = async (request, response) => {
  try {
    const body = request.body || {}; // empty when the request has no JSON body
    const trim = (value) => (typeof value === "string" ? value.trim() : "");
    const name = trim(body.name);
    const email = trim(body.email).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || !email || !password) {
      return response.status(400).json({ message: "Name, email and password are required" });
    }
    if (!EMAIL.test(email)) {
      return response.status(400).json({ message: "Invalid email" });
    }
    if (password.length < 6) {
      return response.status(400).json({ message: "Password must be at least 6 characters" });
    }
    if (await User.findOne({ where: { email } })) {
      return response.status(409).json({ message: "Email is already registered" });
    }

    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ name, email, password: hash });
    return response.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// LOGIN — same message for an unknown email and a wrong password
export const login = async (request, response) => {
  try {
    const body = request.body || {};
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return response.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.scope("withPassword").findOne({ where: { email } });
    const valid = user && (await bcrypt.compare(password, user.password));
    if (!valid) {
      return response.status(401).json({ message: "Invalid email or password" });
    }

    return response.status(200).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// ME — the logged-in user (set by requireAuth)
export const me = async (request, response) => {
  return response.status(200).json({ user: publicUser(request.user) });
};

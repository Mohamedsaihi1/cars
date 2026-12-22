import jwt from "jsonwebtoken";
import { User } from "../models/index.js";

// Lets the request through only with a valid "Authorization: Bearer <token>" header.
// Puts the logged-in user on request.user.
export const requireAuth = async (request, response, next) => {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return response.status(401).json({ message: "Authentication required" });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return response.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const user = await User.findByPk(payload.id);
    if (!user) {
      return response.status(401).json({ message: "Invalid or expired token" });
    }
    request.user = user;
    return next();
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// Use after requireAuth: lets only admins through.
export const requireAdmin = (request, response, next) => {
  if (request.user?.role !== "admin") {
    return response.status(403).json({ message: "Admin only" });
  }
  return next();
};

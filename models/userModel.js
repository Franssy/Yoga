import bcrypt from "bcrypt";
import { usersDb } from "./_db.js";

class UserModel {
  constructor() {
    this.db = usersDb;
  }

  static normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  static escapeRegExp(value) {
    return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  static async create(data) {
    const userModel = new UserModel();
    const payload = {
      ...data,
      password: data.password || "default-password",
    };
    return userModel.createUser(payload);
  }

  // Create a new user (default role = "user")
  async createUser({ name, email, password, role = "user" }) {
    try {
      const normalizedEmail = UserModel.normalizeEmail(email);
      const existing = await this.findByEmail(normalizedEmail);
      if (existing) {
        throw new Error("Email already registered");
      }

      const allowedRoles = ["user", "student", "organiser", "instructor"];
      const safeRole = allowedRoles.includes(role) ? role : "user";

      const hashed = await bcrypt.hash(password, 10);

      const user = {
        name: String(name || "").trim(),
        email: normalizedEmail,
        password: hashed,
        role: safeRole,
        createdAt: new Date(),
      };

      return await this.db.insert(user);
    } catch (err) {
      throw err;
    }
  }

  // Find user by email
  async findByEmail(email) {
    try {
      const normalizedEmail = UserModel.normalizeEmail(email);
      const regex = new RegExp(`^${UserModel.escapeRegExp(normalizedEmail)}$`, "i");
      return await this.db.findOne({ email: regex });
    } catch (err) {
      throw err;
    }
  }

  // Find user by ID
  async findById(id) {
    try {
      return await this.db.findOne({ _id: id });
    } catch (err) {
      throw err;
    }
  }

  // Verify password for login
  async verifyPassword(user, password) {
    try {
      return await bcrypt.compare(password, user.password);
    } catch (err) {
      throw err;
    }
  }

  // Authenticate user by email + password
  async authenticate(email, password) {
    try {
      const user = await this.findByEmail(email);
      if (!user) return null;

      const ok = await bcrypt.compare(password, user.password);
      return ok ? user : null;
    } catch (err) {
      throw err;
    }
  }

  // Get all users (for organiser management)
  async getAllUsers() {
    return this.db.find({});
  }

  // Delete a user (organiser-only action)
  async deleteUser(id) {
    return this.db.remove({ _id: id });
  }

  async updateUser(id, updates) {
    try {
      return await this.db.update(
        { _id: id },
        { $set: updates }
      );
    } catch (err) {
      throw err;
    }
  }
}

export default UserModel;
export { UserModel };
import { randomUUID } from "crypto";
import { env } from "../config/env.js";
import { dataStore } from "../db/dataStore.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { createToken } from "../utils/token.js";

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const shapeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role || "candidate",
  createdAt: user.createdAt
});

const issueAuthPayload = (user) => ({
  token: createToken({
    payload: {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role || "candidate"
    },
    secret: env.tokenSecret,
    expiresInHours: env.tokenTtlHours
  }),
  user: shapeUser(user)
});

export const registerUser = async ({ name, email, password, role = "candidate" }) => {
  if (!name || !email || !password) {
    throw Object.assign(new Error("Name, email, and password are required."), {
      status: 400
    });
  }

  const normalizedName = String(name).trim();
  const normalizedEmail = String(email).toLowerCase().trim();
  const passwordValue = String(password);

  if (!normalizedName) {
    throw Object.assign(new Error("Name is required."), {
      status: 400
    });
  }

  if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
    throw Object.assign(new Error("Enter a valid email address."), {
      status: 400
    });
  }

  if (passwordValue.length < 6 || !passwordValue.trim()) {
    throw Object.assign(new Error("Password must be at least 6 characters."), {
      status: 400
    });
  }

  const normalizedRole = role === "recruiter" ? "recruiter" : "candidate";

  if (await dataStore.findUserByEmail(normalizedEmail)) {
    throw Object.assign(new Error("An account already exists for that email."), {
      status: 409
    });
  }

  const user = await dataStore.createUser({
    id: randomUUID(),
    name: normalizedName,
    email: normalizedEmail,
    passwordHash: hashPassword(passwordValue),
    role: normalizedRole,
    createdAt: new Date().toISOString()
  });

  return issueAuthPayload(user);
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw Object.assign(new Error("Email and password are required."), {
      status: 400
    });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const passwordValue = String(password);

  if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
    throw Object.assign(new Error("Enter a valid email address."), {
      status: 400
    });
  }

  if (!passwordValue) {
    throw Object.assign(new Error("Password is required."), {
      status: 400
    });
  }

  const user = await dataStore.findUserByEmail(normalizedEmail);

  if (!user || !verifyPassword(passwordValue, user.passwordHash)) {
    throw Object.assign(new Error("Invalid email or password."), { status: 401 });
  }

  return issueAuthPayload(user);
};

export const getUserProfile = async (userId) => {
  const user = await dataStore.findUserById(userId);

  if (!user) {
    throw Object.assign(new Error("User not found."), { status: 404 });
  }

  return shapeUser(user);
};

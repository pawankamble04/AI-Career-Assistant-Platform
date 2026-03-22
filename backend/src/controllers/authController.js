import { getUserProfile, loginUser, registerUser } from "../services/authService.js";

export const register = async (req, res) => {
  const payload = await registerUser(req.body);
  res.status(201).json(payload);
};

export const login = async (req, res) => {
  const payload = await loginUser(req.body);
  res.json(payload);
};

export const me = async (req, res) => {
  res.json({ user: await getUserProfile(req.user.userId) });
};

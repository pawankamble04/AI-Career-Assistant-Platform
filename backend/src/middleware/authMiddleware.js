import { env } from "../config/env.js";
import { verifyToken } from "../utils/token.js";

export const requireAuth = (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return next(Object.assign(new Error("Authorization token is missing."), { status: 401 }));
  }

  const token = authHeader.replace("Bearer ", "");
  req.user = verifyToken({ token, secret: env.tokenSecret });
  return next();
};


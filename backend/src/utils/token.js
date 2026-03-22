import { createHmac } from "crypto";

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

const sign = (payload, secret) =>
  createHmac("sha256", secret).update(payload).digest("base64url");

export const createToken = ({ payload, secret, expiresInHours }) => {
  const header = { alg: "HS256", typ: "JWT" };
  const body = {
    ...payload,
    exp: Date.now() + expiresInHours * 60 * 60 * 1000
  };
  const encodedHeader = encode(header);
  const encodedPayload = encode(body);
  const signature = sign(`${encodedHeader}.${encodedPayload}`, secret);
  return `${encodedHeader}.${encodedPayload}.${signature}`;
};

export const verifyToken = ({ token, secret }) => {
  const [encodedHeader, encodedPayload, signature] = token.split(".");

  if (!encodedHeader || !encodedPayload || !signature) {
    throw Object.assign(new Error("Invalid token format"), { status: 401 });
  }

  const expectedSignature = sign(`${encodedHeader}.${encodedPayload}`, secret);

  if (expectedSignature !== signature) {
    throw Object.assign(new Error("Invalid token signature"), { status: 401 });
  }

  const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));

  if (payload.exp < Date.now()) {
    throw Object.assign(new Error("Token expired"), { status: 401 });
  }

  return payload;
};


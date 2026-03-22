import mongoose from "mongoose";
import { env } from "../config/env.js";

const dbState = {
  mode: env.mongoUri ? "connecting" : "memory",
  connected: false,
  lastError: ""
};

export const connectDatabase = async () => {
  if (!env.mongoUri) {
    dbState.mode = "memory";
    dbState.connected = false;
    return dbState;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      dbName: env.mongoDbName
    });
    dbState.mode = "mongodb";
    dbState.connected = true;
    dbState.lastError = "";
  } catch (error) {
    dbState.mode = "memory";
    dbState.connected = false;
    dbState.lastError = error.message;
    console.error("MongoDB connection failed. Falling back to memory mode.", error.message);
  }

  return dbState;
};

export const getDatabaseStatus = () => ({
  mode: dbState.mode,
  connected: dbState.connected,
  lastError: dbState.lastError
});

export const isMongoEnabled = () => dbState.connected;


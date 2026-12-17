import { ENV } from "./utils/env.js"
import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import http from "http"
import mongoose from "mongoose"
import connectDB from "./Config/db.js"
import authRoute from "./Route/authRoute.js"
import messageRoute from "./Route/messageRoute.js"
import { closeWelcomeEmailQueue, startWelcomeEmailWorker } from "./queues/emailQueue.js"
import {app, server} from "./utils/socket.js"


let shutdownStarted = false;
const defaultJsonParser = express.json();
const profilePicJsonParser = express.json({ limit: "7mb" });
const messageJsonParser = express.json({ limit: "21mb" });

app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }))
app.use(cookieParser())

// Allow larger base64 profile pictures without increasing the JSON limit for other routes.
app.use((req, res, next) => {
  const isProfilePicUpdate = req.method === "PUT" && req.path === "/api/auth/update-profile";
  const isMessageSend = req.method === "POST" && /^\/api\/messages\/send\/[^/]+$/.test(req.path);
  const jsonParser = isProfilePicUpdate
    ? profilePicJsonParser
    : isMessageSend
      ? messageJsonParser
      : defaultJsonParser;
  return jsonParser(req, res, next);
})
const port = Number(ENV.PORT)

app.use("/api/auth", authRoute)
app.use("/api/messages", messageRoute)

const shutdown = async (signal) => {
  if (shutdownStarted) {
    return;
  }
  shutdownStarted = true;
  console.log(`${signal} received; shutting down gracefully`);

  let shutdownFailed = false;

  if (server.listening) {
    try {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    } catch (error) {
      shutdownFailed = true;
      console.error(`Failed to close HTTP server: ${error.message}`);
    }
  }

  try {
    await closeWelcomeEmailQueue();
  } catch (error) {
    shutdownFailed = true;
    console.error(`Failed to close welcome email queue: ${error.message}`);
  }

  try {
    await mongoose.connection.close();
    console.log("MongoDB connection closed");
  } catch (error) {
    shutdownFailed = true;
    console.error(`Failed to close MongoDB connection: ${error.message}`);
  }

  process.exitCode = shutdownFailed ? 1 : 0;
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

const startServer = async () => {
  try {
    await connectDB();
    await startWelcomeEmailWorker();
    server.listen(port, () => {
      console.log(`Server running in ${ENV.NODE_ENV} mode on port: ${port}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
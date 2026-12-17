import "dotenv/config";

if (!process.env.JWT_SECRET) {
  throw new Error("Defina JWT_SECRET no arquivo .env");
}

export const env = {
  port: process.env.PORT || 3000,
  frontendUrl: (process.env.FRONTEND_URL || "http://localhost:5173").trim().replace(/\/+$/, ""),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET,
};
import { prisma } from "../config/database.js";
import { Router } from "express";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ success: true, message: "API do Atentah funcionando!" });
});

router.get("/health/db", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ success: true, message: "Banco conectado!" });
});

export default router;
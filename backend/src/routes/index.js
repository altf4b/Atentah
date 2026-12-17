import { prisma } from "../config/database.js";
import { Router } from "express";
import authRoutes from "./authRoutes.js";
import projectRoutes from "./projectRoutes.js";
import taskRoutes from "./taskRoutes.js";
import checklistRoutes from "./checklistRoutes.js";
import tagRoutes from "./tagRoutes.js";
import calendarRoutes from "./calendarRoutes.js";
import eventRoutes from "./eventRoutes.js";
import holidayRoutes from "./holidayRoutes.js";
import routineRoutes from "./routineRoutes.js";
import objectiveRoutes from "./objectiveRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/projects", projectRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/routines", routineRoutes);
router.use("/tags", tagRoutes);
router.use("/tasks", taskRoutes);
router.use("/checklist", checklistRoutes);
router.use("/calendar", calendarRoutes);
router.use("/events", eventRoutes);
router.use("/holidays", holidayRoutes);
router.use("/objectives", objectiveRoutes);
router.get("/health", (req, res) => {
  res.json({ success: true, message: "API do Atentah funcionando!" });
});

router.get("/health/db", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ success: true, message: "Banco conectado!" });
});

export default router;
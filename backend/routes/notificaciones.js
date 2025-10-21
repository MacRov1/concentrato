import express from "express";
import Notificacion from "../models/Notificacion.js";

const router = express.Router();

/**
 * Obtener notificaciones de un usuario
 */
router.get("/:userId", async (req, res) => {
  try {
    const notifs = await Notificacion.find({ usuario: req.params.userId })
      .populate("pacto")
      .sort({ createdAt: -1 })
      .lean();

    res.json(notifs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener notificaciones", error });
  }
});

export default router;

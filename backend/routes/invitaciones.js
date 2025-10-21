import express from "express";
import Invitacion from "../models/Invitacion.js";
import Usuario from "../models/Usuario.js";
import Grupo from "../models/Grupo.js";

const router = express.Router();

/* =====================================================
   📩 CREAR INVITACIÓN
===================================================== */
router.post("/", async (req, res) => {
  try {
    const { grupoId, deId, paraEmail } = req.body;

    if (!grupoId || !deId || !paraEmail) {
      return res.status(400).json({ message: "Faltan datos requeridos." });
    }

    const grupo = await Grupo.findById(grupoId);
    if (!grupo) return res.status(404).json({ message: "Grupo no encontrado." });

    const existente = await Invitacion.findOne({
      grupo: grupoId,
      para_email: paraEmail.toLowerCase(),
      estado: "pendiente",
    });
    if (existente)
      return res
        .status(400)
        .json({ message: "Ya existe una invitación pendiente para este correo." });

    const invitacion = new Invitacion({
      grupo: grupoId,
      de: deId,
      para_email: paraEmail.toLowerCase(),
    });

    await invitacion.save();
    res.status(201).json({
      message: "Invitación creada correctamente",
      invitacion,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear invitación", error });
  }
});

/* =====================================================
   📬 OBTENER INVITACIONES POR EMAIL
===================================================== */
router.get("/:email", async (req, res) => {
  try {
    const invitaciones = await Invitacion.find({
      para_email: req.params.email.toLowerCase(),
      estado: "pendiente",
    })
      .populate("grupo", "nombre descripcion")
      .populate("de", "nombre email");

    res.json(invitaciones);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener invitaciones", error });
  }
});

/* =====================================================
   ✅ RESPONDER INVITACIÓN
===================================================== */
router.post("/:id/responder", async (req, res) => {
  try {
    const { aceptar, userId } = req.body;
    const invitacion = await Invitacion.findById(req.params.id);

    if (!invitacion)
      return res.status(404).json({ message: "Invitación no encontrada." });

    invitacion.estado = aceptar ? "aceptada" : "rechazada";
    await invitacion.save();

    if (aceptar) {
      const grupo = await Grupo.findById(invitacion.grupo);
      if (!grupo.miembros.includes(userId)) {
        grupo.miembros.push(userId);
        await grupo.save();
      }
    }

    res.json({ message: aceptar ? "Te uniste al grupo" : "Invitación rechazada" });
  } catch (error) {
    res.status(500).json({ message: "Error al responder invitación", error });
  }
});

export default router;

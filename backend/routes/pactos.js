import express from "express";
import Pacto from "../models/Pacto.js";
import Grupo from "../models/Grupo.js";
import RegistroPacto from "../models/RegistroPacto.js";

const router = express.Router();

// Util: comienzo del día (hora 00:00)
const startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

// === OBTENER PACTOS DE UN USUARIO ===
router.get("/:userId", async (req, res) => {
  try {
    const gruposUsuario = await Grupo.find({ miembros: req.params.userId });
    const idsGrupos = gruposUsuario.map((g) => g._id);

    const pactos = await Pacto.find({ grupo: { $in: idsGrupos } })
      .populate("grupo")
      .lean();

    res.json(pactos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener pactos", error });
  }
});

// === OBTENER PACTOS POR GRUPO ===
router.get("/grupo/:groupId", async (req, res) => {
  try {
    const pactos = await Pacto.find({ grupo: req.params.groupId })
      .populate("grupo")
      .lean();

    res.json(pactos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener pactos del grupo", error });
  }
});

// === CREAR UN NUEVO PACTO ===
router.post("/", async (req, res) => {
  try {
    const {
      grupo,
      limite_tiempo,
      castigo,
      recompensa,
      duracion_dias,
      creador,
      nombre,
      descripcion,
    } = req.body;

    const grupoInfo = await Grupo.findById(grupo).populate("miembros");
    if (!grupoInfo) return res.status(404).json({ message: "Grupo no encontrado" });

    if (grupoInfo.miembros.length < 2) {
      return res.status(400).json({
        message: "El grupo debe tener al menos dos integrantes para crear un pacto.",
      });
    }

    // Verificar si ya hay un pacto activo o pendiente
    const pactoExistente = await Pacto.findOne({
      grupo,
      estado: { $in: ["pendiente", "activo"] },
    });
    if (pactoExistente) {
      return res.status(400).json({
        message: "Ya existe un pacto activo o pendiente en este grupo.",
      });
    }

    const miembros = grupoInfo.miembros.map((m) => m._id);
    const pendientes = miembros.filter((id) => id.toString() !== creador);

    const nuevoPacto = new Pacto({
      grupo,
      limite_tiempo,
      castigo,
      recompensa,
      duracion_dias,
      creador,
      aceptados: [creador],
      pendientes,
      estado: "pendiente",
      nombre,
      descripcion,
    });

    await nuevoPacto.save();
    res.status(201).json({ message: "Pacto creado correctamente", pacto: nuevoPacto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear pacto", error });
  }
});

// === ACEPTAR PACTO ===
router.post("/:pactoId/aceptar", async (req, res) => {
  try {
    const { userId } = req.body;
    const pacto = await Pacto.findById(req.params.pactoId);

    if (!pacto) return res.status(404).json({ message: "Pacto no encontrado" });
    if (pacto.estado !== "pendiente")
      return res.status(400).json({ message: "Este pacto ya fue activado o finalizado" });

    if (pacto.aceptados.includes(userId))
      return res.status(400).json({ message: "Ya aceptaste este pacto" });

    pacto.aceptados.push(userId);
    pacto.pendientes = pacto.pendientes.filter(
      (id) => id.toString() !== userId.toString()
    );

    // Si todos aceptaron → activar
    if (pacto.pendientes.length === 0) {
      pacto.estado = "activo";
      pacto.fecha_activacion = new Date();
    }

    await pacto.save();

    res.json({
      message:
        pacto.estado === "activo"
          ? "Todos los miembros aceptaron. El pacto está activo."
          : "Has aceptado el pacto. Aún faltan miembros.",
      pacto,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al aceptar pacto", error });
  }
});

// === YA REGISTRÓ HOY ===
router.get("/:pactoId/uso/hoy", async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ message: "Falta userId en la query." });

    const pacto = await Pacto.findById(req.params.pactoId);
    if (!pacto) return res.status(404).json({ message: "Pacto no encontrado" });
    if (pacto.estado !== "activo") {
      return res.json({ registradoHoy: false });
    }

    const hoy = startOfDay();
    const registro = await RegistroPacto.findOne({
      pacto: pacto._id,
      usuario: userId,
      fecha: hoy,
    }).lean();

    res.json({
      registradoHoy: !!registro,
      registro: registro || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al verificar registro de hoy", error });
  }
});

// === REGISTRAR USO DIARIO ===
router.post("/:pactoId/uso", async (req, res) => {
  try {
    const { userId, minutos } = req.body;
    const pacto = await Pacto.findById(req.params.pactoId);

    if (!pacto) return res.status(404).json({ message: "Pacto no encontrado" });
    if (pacto.estado !== "activo")
      return res.status(400).json({ message: "Solo puedes registrar uso en pactos activos" });

    // Evitar registro doble por día
    const hoy = startOfDay();

    const yaRegistrado = await RegistroPacto.findOne({
      pacto: pacto._id,
      usuario: userId,
      fecha: hoy,
    });

    if (yaRegistrado) {
      return res.status(400).json({
        message: "Ya registraste tus minutos para hoy.",
      });
    }

    const nuevoRegistro = new RegistroPacto({
      pacto: pacto._id,
      usuario: userId,
      fecha: hoy,
      minutos,
    });

    await nuevoRegistro.save();
    res.status(201).json({
      message: `Uso registrado (${minutos} min)`,
      registro: nuevoRegistro,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al registrar uso", error });
  }
});

// === HISTORIAL DE USO POR PACTO ===
router.get("/:pactoId/historial", async (req, res) => {
  try {
    const registros = await RegistroPacto.find({ pacto: req.params.pactoId })
      .populate("usuario", "nombre email")
      .sort({ fecha: -1 })
      .lean();

    if (registros.length === 0) {
      return res.json({ message: "No hay registros aún.", registros: [] });
    }

    res.json({ registros });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener historial de uso", error });
  }
});

// === LIMPIEZA AUTOMÁTICA DE PACTOS ===
setInterval(async () => {
  const ahora = new Date();

  // 1️⃣ Expirar pactos pendientes con más de 3 días
  const tresDiasAtras = new Date(ahora - 3 * 24 * 60 * 60 * 1000);
  const expirados = await Pacto.updateMany(
    { estado: "pendiente", createdAt: { $lte: tresDiasAtras } },
    { estado: "expirado" }
  );

  // 2️⃣ Finalizar pactos activos que ya superaron su duración
  const pactosActivos = await Pacto.find({ estado: "activo" });
  for (const pacto of pactosActivos) {
    if (pacto.fecha_activacion) {
      const fechaFin = new Date(pacto.fecha_activacion);
      fechaFin.setDate(fechaFin.getDate() + pacto.duracion_dias);
      if (ahora >= fechaFin) {
        pacto.estado = "finalizado";
        await pacto.save();
        console.log(`🏁 Pacto "${pacto.nombre}" finalizado automáticamente.`);
      }
    }
  }

  if (expirados.modifiedCount > 0) {
    console.log(`🕒 ${expirados.modifiedCount} pactos pendientes expiraron automáticamente.`);
  }
}, 60 * 60 * 1000); // cada hora

export default router;

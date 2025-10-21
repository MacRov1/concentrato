import express from "express";
import Grupo from "../models/Grupo.js";
import Usuario from "../models/Usuario.js";
import Invitacion from "../models/Invitacion.js";

const router = express.Router();

/* =====================================================
   📦 CREAR NUEVO GRUPO
   Body:
   {
     nombre: string,
     descripcion: string,
     creadorId: string,
     miembros?: [ids de usuarios],
     invitadosEmails?: [string]
   }
===================================================== */
router.post("/", async (req, res) => {
  try {
    const { nombre, descripcion, creadorId, miembros = [], invitadosEmails = [] } = req.body;

    if (!nombre?.trim() || !descripcion?.trim()) {
      return res.status(400).json({ message: "El nombre y la descripción son obligatorios." });
    }

    if (!creadorId) {
      return res.status(400).json({ message: "Falta el ID del creador del grupo." });
    }

    // Asegurarse que el creador exista
    const creador = await Usuario.findById(creadorId);
    if (!creador) return res.status(404).json({ message: "Creador no encontrado" });

    // Siempre incluir al creador en miembros
    const miembrosFinal = [...new Set([...miembros, creadorId])];

    // Crear grupo
    const nuevoGrupo = new Grupo({
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      creador: creadorId,
      miembros: miembrosFinal,
    });

    await nuevoGrupo.save();

    // Enviar invitaciones por correo si existen
    if (invitadosEmails.length > 0) {
      for (const email of invitadosEmails) {
        const invitado = await Usuario.findOne({ email });
        if (invitado && !miembrosFinal.includes(invitado._id)) {
          // invitación a usuario existente
          const duplicada = await Invitacion.findOne({
            grupo: nuevoGrupo._id,
            para_email: invitado.email,
            estado: "pendiente",
          });
          if (!duplicada) {
            await Invitacion.create({
              grupo: nuevoGrupo._id,
              de: creadorId,
              para_email: invitado.email,
            });
          }
        } else if (!invitado) {
          // invitación a correo no registrado
          await Invitacion.create({
            grupo: nuevoGrupo._id,
            de: creadorId,
            para_email: email.toLowerCase(),
          });
        }
      }
    }

    res.status(201).json({
      message: "Grupo creado correctamente",
      _id: nuevoGrupo._id,
      nombre: nuevoGrupo.nombre,
    });
  } catch (error) {
    console.error("Error al crear grupo:", error);
    res.status(500).json({ message: "Error al crear grupo", error });
  }
});

/* =====================================================
   📄 OBTENER GRUPOS DE UN USUARIO
===================================================== */
router.get("/:userId", async (req, res) => {
  try {
    const grupos = await Grupo.find({ miembros: req.params.userId })
      .populate("creador", "nombre email")
      .populate("miembros", "nombre email")
      .lean();

    res.json(grupos);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener grupos", error });
  }
});

/* =====================================================
   📘 OBTENER DETALLE DE UN GRUPO POR ID
   Incluye: descripción, creador, lista de miembros e invitados
===================================================== */
router.get("/detalle/:groupId", async (req, res) => {
  try {
    const grupo = await Grupo.findById(req.params.groupId)
      .populate("creador", "nombre email")
      .populate("miembros", "nombre email")
      .lean();

    if (!grupo) return res.status(404).json({ message: "Grupo no encontrado" });

    // Obtener invitaciones pendientes
    const invitaciones = await Invitacion.find({
      grupo: req.params.groupId,
      estado: "pendiente",
    })
      .populate("de", "nombre email")
      .lean();

    res.json({
      _id: grupo._id,
      nombre: grupo.nombre,
      descripcion: grupo.descripcion,
      creador: grupo.creador,
      miembros: grupo.miembros,
      invitadosPendientes: invitaciones.map((inv) => ({
        _id: inv._id,
        para_email: inv.para_email,
        de: inv.de,
        estado: inv.estado,
      })),
      creadoEn: grupo.createdAt,
    });
  } catch (error) {
    console.error("Error al obtener detalle del grupo:", error);
    res.status(500).json({ message: "Error al obtener detalle del grupo", error });
  }
});

/* =====================================================
   🔗 OBTENER GRUPOS CON SUS PACTOS ACTIVOS
===================================================== */
import Pacto from "../models/Pacto.js";

router.get("/con-pactos/:userId", async (req, res) => {
  try {
    // Buscar todos los grupos del usuario
    const grupos = await Grupo.find({ miembros: req.params.userId })
      .populate("creador", "nombre email")
      .populate("miembros", "nombre email")
      .lean();

    // Buscar pactos activos o pendientes de esos grupos
    const idsGrupos = grupos.map((g) => g._id);
    const pactos = await Pacto.find({ grupo: { $in: idsGrupos } })
      .populate("grupo", "nombre")
      .lean();

    // Asociar pactos a sus grupos
    const gruposConPactos = grupos.map((g) => ({
      ...g,
      pactos: pactos.filter((p) => p.grupo._id.toString() === g._id.toString()),
    }));

    res.json(gruposConPactos);
  } catch (error) {
    console.error("Error al obtener grupos con pactos:", error);
    res.status(500).json({ message: "Error al obtener grupos con pactos", error });
  }
});


export default router;

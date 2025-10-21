import express from "express";
import bcrypt from "bcrypt";
import Usuario from "../models/Usuario.js";

const router = express.Router();

// === REGISTRO ===
router.post("/register", async (req, res) => {
  try {
    const { nombre, email, contraseña, edad } = req.body;

    if (!nombre || !email || !contraseña) {
      return res.status(400).json({ message: "Todos los campos son obligatorios" });
    }

    const existente = await Usuario.findOne({ email });
    if (existente) {
      return res.status(400).json({ message: "El email ya está registrado" });
    }

    const nuevo = new Usuario({
      nombre,
      email,
      contraseña, // 👈 sin hash acá
      edad,
    });

    await nuevo.save();

    res.status(201).json({
      message: "Usuario registrado exitosamente",
      user: {
        _id: nuevo._id,
        nombre: nuevo.nombre,
        email: nuevo.email,
        edad: nuevo.edad,
      },
    });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({
      message: "Error al registrar usuario",
      error: error.message,
    });
  }
});


// === LOGIN ===
router.post("/login", async (req, res) => {
  try {
    const { email, contraseña } = req.body;

    // Validar datos
    if (!email || !contraseña) {
      return res.status(400).json({ message: "Email y contraseña son obligatorios" });
    }

    const user = await Usuario.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Correo o contraseña incorrectos" });
    }

    // Comparar contraseña hasheada
    const validPassword = await bcrypt.compare(contraseña, user.contraseña);
    if (!validPassword) {
      return res.status(401).json({ message: "Correo o contraseña incorrectos" });
    }

    // Responder al frontend
    res.status(200).json({
      message: "Login exitoso",
      user: {
        _id: user._id,
        nombre: user.nombre,
        email: user.email,
        edad: user.edad,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({
      message: "Error de servidor al iniciar sesión",
      error: error.message,
    });
  }
});

// === BUSCAR USUARIO POR NOMBRE O EMAIL (para invitar) ===
router.get("/usuarios/buscar/:query", async (req, res) => {
  try {
    const { query } = req.params;
    const usuario = await Usuario.findOne({
      $or: [
        { email: { $regex: query, $options: "i" } },
        { nombre: { $regex: query, $options: "i" } },
      ],
    }).lean();

    if (!usuario) return res.status(404).json({ message: "Usuario no encontrado" });

    res.json({ usuario });
  } catch (error) {
    res.status(500).json({ message: "Error al buscar usuario", error });
  }
});

// === BUSCAR USUARIOS (autocompletado) ===
router.get("/buscar/:query", async (req, res) => {
  try {
    const { query } = req.params;

    if (!query.trim()) return res.json([]);

    const usuarios = await Usuario.find({
      $or: [
        { nombre: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ],
    })
      .select("nombre email _id")
      .limit(10)
      .lean();

    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ message: "Error al buscar usuarios", error });
  }
});


export default router;

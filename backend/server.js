import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import pactosRoutes from "./routes/pactos.js";
import notificacionesRoutes from "./routes/notificaciones.js";
import gruposRoutes from "./routes/grupos.js";
import invitacionesRoutes from "./routes/invitaciones.js";
import usuariosRoutes from "./routes/usuarios.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// === Mongo ===
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch(err => console.error("❌ Error Mongo:", err));

// === Rutas ===
app.use("/api/pactos", pactosRoutes);
app.use("/api/notificaciones", notificacionesRoutes);
app.use("/api/grupos", gruposRoutes);
app.use("/api/invitaciones", invitacionesRoutes);
app.use("/api", usuariosRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en puerto ${PORT}`));

import mongoose from "mongoose";

const grupoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  creador: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  miembros: [{ type: mongoose.Schema.Types.ObjectId, ref: "Usuario" }],
  descripcion: { type: String },
}, { timestamps: true });

export default mongoose.model("Grupo", grupoSchema);

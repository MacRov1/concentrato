import mongoose from "mongoose";

const notificacionSchema = new mongoose.Schema({
  pacto: { type: mongoose.Schema.Types.ObjectId, ref: "Pacto", required: true },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  mensaje: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model("Notificacion", notificacionSchema);

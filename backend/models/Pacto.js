import mongoose from "mongoose";

const pactoSchema = new mongoose.Schema(
  {
    grupo: { type: mongoose.Schema.Types.ObjectId, ref: "Grupo", required: true },
    nombre: { type: String, required: true },
    descripcion: { type: String, required: true },

    limite_tiempo: { type: Number, required: true }, // minutos por día
    castigo: { type: String, required: true },
    recompensa: { type: String, required: true },
    duracion_dias: { type: Number, required: true },

    estado: {
      type: String,
      enum: ["pendiente", "activo", "finalizado", "cancelado", "expirado"],
      default: "pendiente",
    },

    creador: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
    aceptados: [{ type: mongoose.Schema.Types.ObjectId, ref: "Usuario" }],
    pendientes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Usuario" }],

    fecha_creacion: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("Pacto", pactoSchema);

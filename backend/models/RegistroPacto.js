import mongoose from "mongoose";

const registroPactoSchema = new mongoose.Schema(
  {
    pacto: { type: mongoose.Schema.Types.ObjectId, ref: "Pacto", required: true },
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
    fecha: { type: Date, required: true },
    minutos: { type: Number, required: true },
  },
  { timestamps: true }
);

// Un registro por usuario por día
registroPactoSchema.index({ pacto: 1, usuario: 1, fecha: 1 }, { unique: true });

export default mongoose.model("RegistroPacto", registroPactoSchema);

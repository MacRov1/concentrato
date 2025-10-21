import mongoose from "mongoose";

const invitacionSchema = new mongoose.Schema(
  {
    grupo: { type: mongoose.Schema.Types.ObjectId, ref: "Grupo", required: true },
    de: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
    para_email: { type: String, required: true },
    estado: {
      type: String,
      enum: ["pendiente", "aceptada", "rechazada"],
      default: "pendiente",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Invitacion", invitacionSchema);

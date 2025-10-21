import mongoose from "mongoose";
import bcrypt from "bcrypt";

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
      minlength: [3, "El nombre debe tener al menos 3 caracteres"],
    },
    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,
      lowercase: true,
      match: [/.+\@.+\..+/, "Debe ser un correo electrónico válido"],
    },
    contraseña: {
      type: String,
      required: [true, "La contraseña es obligatoria"],
      minlength: [6, "La contraseña debe tener al menos 6 caracteres"],
    },
    edad: {
      type: Number,
      min: [15, "La edad mínima es 15 años"],
      max: [99, "La edad máxima es 99 años"],
      default: 18,
    },
  },
  { timestamps: true }
);

// === HOOK: Hash automático antes de guardar ===
usuarioSchema.pre("save", async function (next) {
  if (!this.isModified("contraseña")) return next(); // solo si se cambia
  try {
    const salt = await bcrypt.genSalt(10);
    this.contraseña = await bcrypt.hash(this.contraseña, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// === Método opcional para comparar contraseñas ===
usuarioSchema.methods.compararContraseña = async function (contraseñaIngresada) {
  return await bcrypt.compare(contraseñaIngresada, this.contraseña);
};

export default mongoose.model("Usuario", usuarioSchema);

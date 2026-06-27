import mongoose from "mongoose";

const tutorSchema = new mongoose.Schema(
  {
    rutTutor: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    Nombre: {
      type: String,
      required: true,
    },
    Correo: {
      type: String,
      required: true,
    },
    Celular: {
      type: String,
    },
    Direccion: {
      type: String,
    },
    FechaNacimiento: {
      type: Date,
    },
    Genero: {
      type: String,
      enum: ['Masculino', 'Femenino', 'Otro'],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Tutor", tutorSchema);
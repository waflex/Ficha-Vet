import mongoose from 'mongoose';

const mascotaSchema = new mongoose.Schema(
  {
    Rut_Ficha_Masc: {
      type: String,
      required: true,
      unique: true,
    },
    Nombre: {
      type: String,
      required: true,
    },
    Especie: {
      type: String,
      required: true,
    },
    Raza: {
      type: String,
    },
    Sexo: {
      type: String,
      enum: ['Macho', 'Hembra', 'Desconocido'],
      default: 'Desconocido',
    },
    Color: {
      type: String,
    },
    FechaNacimiento: {
      type: Date,
    },
    PesoRegistro: {
      type: Number,
    },
    Castrado: {
      type: Boolean,
      default: false,
    },
    Alergias: {
      type: String,
      default: 'Sin alergias conocidas',
    },
    Antecedentes: {
      type: String,
      default: 'Sin Antecedentes',
    },
    Rut_Tutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tutor',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Mascota', mascotaSchema);
import mongoose from 'mongoose';

const vacunaSchema = new mongoose.Schema(
  {
    ID_Mascota: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mascota',
      required: true,
    },
    Nombre: {
      type: String,
      required: true,
    },
    FechaAplicacion: {
      type: Date,
      required: true,
    },
    FechaProximaDosis: {
      type: Date,
    },
    Lote: {
      type: String,
    },
    Laboratorio: {
      type: String,
    },
    Dosis: {
      type: String,
    },
    Veterinario: {
      type: String,
    },
    Observaciones: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Vacuna', vacunaSchema);
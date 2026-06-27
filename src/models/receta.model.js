import mongoose from 'mongoose';

const recetaSchema = new mongoose.Schema(
  {
    ID_Ficha: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ficha',
      required: true,
    },
    ID_Mascota: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mascota',
      required: true,
    },
    Medicamento: {
      type: String,
      required: true,
    },
    Dosis: {
      type: String,
      required: true,
    },
    Frecuencia: {
      type: String,
      required: true,
    },
    Duracion: {
      type: String,
    },
    ViaAdministracion: {
      type: String,
      enum: ['Oral', 'Tópica', 'Inyectable', 'Subcutánea', 'Intramuscular', 'Intravenosa', 'Otra'],
    },
    Observaciones: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Receta', recetaSchema);
import mongoose from 'mongoose';

const fichaSchema = new mongoose.Schema(
  {
    Motivo: {
      type: String,
    },
    Sintomas: {
      type: String,
      required: true,
    },
    Estado: {
      type: String,
      enum: ['En Espera', 'Ingresado', 'Finalizado', 'Cancelado'],
      default: 'En Espera',
    },
    ID_Mascota: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mascota',
      required: true,
    },
    ID_Tutor:{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tutor',
    },
    ID_Usuario:{
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Ficha', fichaSchema);
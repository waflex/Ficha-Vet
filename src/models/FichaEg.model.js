import mongoose from 'mongoose';

const fichaEgSchema = new mongoose.Schema(
  {
    ID_Mascota: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mascota',
      required: true,
    },
    ID_Ficha: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ficha',
      required: true,
    },
    Peso: {
      type: String,
      required: true,
    },
    Tamano: {
      type: String,
      required: true,
    },
    Edad: {
      type: String,
      required: true,
    },
    Temperatura: {
      type: String,
    },
    FrecuenciaCardiaca: {
      type: String,
    },
    FrecuenciaRespiratoria: {
      type: String,
    },
    CondicionCorporal: {
      type: String,
      enum: ['Bajo peso', 'Ideal', 'Sobrepeso', 'Obeso'],
    },
    TipoExamen: {
      type: String,
    },
    ID_Usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
    Diagnostico: {
      type: String,
      required: true,
    },
    PruebasDiagnosticas: {
      type: String,
    },
    Tratamiento: {
      type: String,
    },
    Observaciones: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('FichaEg', fichaEgSchema);
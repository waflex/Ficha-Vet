import { useState } from 'react';
import { Lateral } from '../components/Sidebar';
import { MdPets, MdCalculate, MdInfoOutline } from 'react-icons/md';
import { FiDroplet } from 'react-icons/fi';

const medicamentos = [
  { id: 'amoxicilina', nombre: 'Amoxicilina 15%', via: 'Oral/IM', dosis: '15-20 mg/kg', intervalo: 'c/12h', tipo: 'Antibiótico' },
  { id: 'amoxicilina_acido', nombre: 'Amoxicilina + Ác. Clavulánico', via: 'Oral', dosis: '12.5-25 mg/kg', intervalo: 'c/12h', tipo: 'Antibiótico' },
  { id: 'enrofloxacina', nombre: 'Enrofloxacina 10%', via: 'Oral/IM/SC', dosis: '5-10 mg/kg', intervalo: 'c/24h', tipo: 'Antibiótico' },
  { id: 'cefalexina', nombre: 'Cefalexina', via: 'Oral', dosis: '20-30 mg/kg', intervalo: 'c/12h', tipo: 'Antibiótico' },
  { id: 'metronidazol', nombre: 'Metronidazol', via: 'Oral/IV', dosis: '10-15 mg/kg', intervalo: 'c/12h', tipo: 'Antibiótico/Antiprotozoario' },
  { id: 'doxiciclina', nombre: 'Doxiciclina', via: 'Oral', dosis: '5-10 mg/kg', intervalo: 'c/12h', tipo: 'Antibiótico' },
  { id: 'meloxicam', nombre: 'Meloxicam 0.5%', via: 'Oral/SC', dosis: '0.1-0.2 mg/kg', intervalo: 'c/24h', tipo: 'AINE' },
  { id: 'carprofeno', nombre: 'Carprofeno', via: 'Oral/SC/IV', dosis: '2-4 mg/kg', intervalo: 'c/12h', tipo: 'AINE' },
  { id: 'prednisolona', nombre: 'Prednisolona', via: 'Oral', dosis: '0.5-1 mg/kg', intervalo: 'c/24h', tipo: 'Corticoide' },
  { id: 'dexametasona', nombre: 'Dexametasona 0.2%', via: 'Oral/IV/IM', dosis: '0.1-0.2 mg/kg', intervalo: 'c/24h', tipo: 'Corticoide' },
  { id: 'ivermectina', nombre: 'Ivermectina 1%', via: 'SC/Oral', dosis: '0.2-0.4 mg/kg', intervalo: 'c/15-30d', tipo: 'Antiparasitario' },
  { id: 'fipronil', nombre: 'Fipronil Spot-On', via: 'Tópico', dosis: '5-10 mg/kg', intervalo: 'c/30d', tipo: 'Antiparasitario externo' },
  { id: 'prazicuantel', nombre: 'Prazicuantel', via: 'Oral/SC', dosis: '5-10 mg/kg', intervalo: 'dosis única', tipo: 'Antiparasitario interno' },
  { id: 'tramadol', nombre: 'Tramadol', via: 'Oral/IV/IM', dosis: '2-5 mg/kg', intervalo: 'c/8-12h', tipo: 'Analgésico' },
  { id: 'maropitant', nombre: 'Maropitant (Cerenia)', via: 'Oral/SC', dosis: '1-2 mg/kg', intervalo: 'c/24h', tipo: 'Antiemético' },
  { id: 'omeprazol', nombre: 'Omeprazol', via: 'Oral/IV', dosis: '0.5-1 mg/kg', intervalo: 'c/24h', tipo: 'Protector gástrico' },
];

function calcularDosisReal(med, peso) {
  const rangos = {
    amoxicilina: { min: 15, max: 20 },
    amoxicilina_acido: { min: 12.5, max: 25 },
    enrofloxacina: { min: 5, max: 10 },
    cefalexina: { min: 20, max: 30 },
    metronidazol: { min: 10, max: 15 },
    doxiciclina: { min: 5, max: 10 },
    meloxicam: { min: 0.1, max: 0.2 },
    carprofeno: { min: 2, max: 4 },
    prednisolona: { min: 0.5, max: 1 },
    dexametasona: { min: 0.1, max: 0.2 },
    ivermectina: { min: 0.2, max: 0.4 },
    fipronil: { min: 5, max: 10 },
    prazicuantel: { min: 5, max: 10 },
    tramadol: { min: 2, max: 5 },
    maropitant: { min: 1, max: 2 },
    omeprazol: { min: 0.5, max: 1 },
  };
  const r = rangos[med];
  if (!r) return null;
  return {
    minDosisTotal: (r.min * peso).toFixed(1),
    maxDosisTotal: (r.max * peso).toFixed(1),
    rango: `${r.min}-${r.max} mg/kg`,
  };
}

function DosisPage() {
  const [medicamento, setMedicamento] = useState('');
  const [pesoAnimal, setPesoAnimal] = useState('');
  const [resultado, setResultado] = useState(null);

  const medActual = medicamentos.find((m) => m.id === medicamento);

  const calcular = () => {
    if (!medicamento || !pesoAnimal) return;
    const dosis = calcularDosisReal(medicamento, Number(pesoAnimal));
    if (dosis) {
      setResultado({ ...dosis, med: medActual });
    } else {
      setResultado(null);
    }
  };

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-5xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Calculadora de Dosis</h1>
            <p className="page-subtitle">Dosificación veterinaria basada en peso</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 animate-slide-up">
            <div className="lg:col-span-2 card-medical p-5">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <FiDroplet className="text-medical-500" />
                Parámetros
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="label-medical">Medicamento</label>
                  <select value={medicamento} onChange={(e) => { setMedicamento(e.target.value); setResultado(null); }} className="input-medical">
                    <option value="">Seleccionar medicamento...</option>
                    {medicamentos.map((m) => (
                      <option key={m.id} value={m.id}>{m.nombre}</option>
                    ))}
                  </select>
                  {medActual && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className="badge-medical text-2xs">{medActual.tipo}</span>
                      <span className="badge-medical text-2xs">{medActual.via}</span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="label-medical">Peso del animal (kg)</label>
                  <input type="number" value={pesoAnimal} onChange={(e) => setPesoAnimal(e.target.value)} className="input-medical" placeholder="Ej: 15" step="0.1" />
                </div>
                <button onClick={calcular} className="btn-primary w-full flex items-center justify-center gap-2">
                  <MdCalculate /> Calcular
                </button>
              </div>

              {resultado && (
                <div className="mt-5 p-4 bg-medical-50 rounded-xl border border-medical-100 animate-fade-in">
                  <div className="flex items-center gap-2 mb-3">
                    <MdPets className="text-medical-600" />
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display">Resultado</h3>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <p className="text-gray-500">
                      <span className="text-gray-400">Medicamento:</span>{' '}
                      <span className="font-medium text-gray-800">{resultado.med.nombre}</span>
                    </p>
                    <p className="text-gray-500">
                      <span className="text-gray-400">Dosis recomendada:</span>{' '}
                      <span className="font-semibold text-medical-700">{resultado.rango}</span>
                    </p>
                    <p className="text-gray-500">
                      <span className="text-gray-400">Dosis total (mín):</span>{' '}
                      <span className="font-medium text-gray-800">{resultado.minDosisTotal} mg</span>
                    </p>
                    <p className="text-gray-500">
                      <span className="text-gray-400">Dosis total (máx):</span>{' '}
                      <span className="font-medium text-gray-800">{resultado.maxDosisTotal} mg</span>
                    </p>
                    <p className="text-gray-500">
                      <span className="text-gray-400">Intervalo:</span>{' '}
                      <span className="font-medium text-gray-800">{resultado.med.intervalo}</span>
                    </p>
                    <p className="text-gray-500">
                      <span className="text-gray-400">Vía:</span>{' '}
                      <span className="font-medium text-gray-800">{resultado.med.via}</span>
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-3 card-medical p-5">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <MdInfoOutline className="text-medical-500" />
                Tabla de Referencia
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-2 px-2 font-semibold text-gray-500">Medicamento</th>
                      <th className="text-left py-2 px-2 font-semibold text-gray-500">Tipo</th>
                      <th className="text-left py-2 px-2 font-semibold text-gray-500">Dosis</th>
                      <th className="text-left py-2 px-2 font-semibold text-gray-500">Intervalo</th>
                      <th className="text-left py-2 px-2 font-semibold text-gray-500">Vía</th>
                    </tr>
                  </thead>
                  <tbody>
                    {medicamentos.map((m) => (
                      <tr key={m.id} className={`border-b border-gray-50 hover:bg-medical-50/50 transition-colors ${medicamento === m.id ? 'bg-medical-50' : ''}`}>
                        <td className="py-2 px-2 font-medium text-gray-800">{m.nombre}</td>
                        <td className="py-2 px-2 text-gray-500">{m.tipo}</td>
                        <td className="py-2 px-2 text-medical-700 font-medium">{m.dosis}</td>
                        <td className="py-2 px-2 text-gray-500">{m.intervalo}</td>
                        <td className="py-2 px-2 text-gray-500">{m.via}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DosisPage;
import { useState } from 'react';
import { Lateral } from '../components/Sidebar';
import { MdPets, MdRestaurant, MdInfoOutline } from 'react-icons/md';

function calcularBMR(especie, peso, edad, castrado) {
  // Fórmulas basadas en la nutrición veterinaria
  // BMR (Requerimiento Energético Basal) = 70 * (peso^0.75)
  const bmr = 70 * Math.pow(peso, 0.75);
  let factor = 1;

  if (especie === 'perro') {
    if (edad === 'cachorro') factor = 3.0;
    else if (edad === 'adulto') factor = castrado ? 1.6 : 1.8;
    else if (edad === 'senior') factor = 1.4;
  } else if (especie === 'gato') {
    if (edad === 'cachorro') factor = 2.5;
    else if (edad === 'adulto') factor = castrado ? 1.2 : 1.4;
    else if (edad === 'senior') factor = 1.1;
  }

  return Math.round(bmr * factor);
}

function calcularRaciones(especie, peso, kcalDiarias) {
  if (especie === 'perro') {
    const raciones = [
      { nombre: 'Royal Canin Medium Adult', kcalPorGramo: 3.5 },
      { nombre: 'Hill\'s Science Diet Adult', kcalPorGramo: 3.6 },
      { nombre: 'ProPlan Adult', kcalPorGramo: 3.4 },
      { nombre: 'Eukanuba Adult', kcalPorGramo: 3.7 },
    ];
    return raciones.map((r) => ({
      ...r,
      gramos: Math.round(kcalDiarias / r.kcalPorGramo),
    }));
  } else {
    const raciones = [
      { nombre: 'Royal Canin Kitten/Adult', kcalPorGramo: 4.0 },
      { nombre: 'Hill\'s Science Diet Cat', kcalPorGramo: 3.8 },
      { nombre: 'ProPlan Cat', kcalPorGramo: 3.9 },
    ];
    return raciones.map((r) => ({
      ...r,
      gramos: Math.round(kcalDiarias / r.kcalPorGramo),
    }));
  }
}

function sugerirAlimentoHumedo(especie, peso, kcalDiarias) {
  const proporcion = 0.3; // 30% de la dieta puede ser húmedo
  const kcalHumedo = kcalDiarias * proporcion;
  if (especie === 'perro') {
    return {
      nombre: 'Hill\'s Science Diet Adult Wet',
      kcalPorLata: 370,
      latas: (kcalHumedo / 370).toFixed(1),
    };
  }
  return {
    nombre: 'Royal Canin Instinctive Wet',
    kcalPorSobre: 85,
    latas: (kcalHumedo / 85).toFixed(1),
  };
}

function DietasPage() {
  const [especie, setEspecie] = useState('');
  const [peso, setPeso] = useState('');
  const [edad, setEdad] = useState('');
  const [castrado, setCastrado] = useState(false);
  const [dietaGenerada, setDietaGenerada] = useState(null);

  const generarDieta = () => {
    if (!especie || !peso || !edad) return;
    const kcal = calcularBMR(especie, Number(peso), edad, castrado);
    const raciones = calcularRaciones(especie, Number(peso), kcal);
    const humedo = sugerirAlimentoHumedo(especie, Number(peso), kcal);
    setDietaGenerada({ kcal, raciones, humedo, especie, peso: Number(peso) });
  };

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-5xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Plan Nutricional</h1>
            <p className="page-subtitle">Requerimientos energéticos y raciones recomendadas</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 animate-slide-up">
            <div className="lg:col-span-2 card-medical p-5">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <MdRestaurant className="text-medical-500" />
                Parámetros del Paciente
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="label-medical">Especie</label>
                  <select value={especie} onChange={(e) => { setEspecie(e.target.value); setDietaGenerada(null); }} className="input-medical">
                    <option value="">Seleccionar...</option>
                    <option value="perro">Perro</option>
                    <option value="gato">Gato</option>
                  </select>
                </div>
                <div>
                  <label className="label-medical">Peso (kg)</label>
                  <input type="number" value={peso} onChange={(e) => setPeso(e.target.value)} className="input-medical" placeholder="Ej: 15" step="0.1" />
                </div>
                <div>
                  <label className="label-medical">Etapa de vida</label>
                  <select value={edad} onChange={(e) => { setEdad(e.target.value); setDietaGenerada(null); }} className="input-medical">
                    <option value="">Seleccionar...</option>
                    <option value="cachorro">Cachorro / Gatito</option>
                    <option value="adulto">Adulto</option>
                    <option value="senior">Senior</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={castrado} onChange={(e) => setCastrado(e.target.checked)} className="rounded border-gray-300 text-medical-600 focus:ring-medical-500" />
                  Esterilizado / Castrado
                </label>
                <button onClick={generarDieta} className="btn-primary w-full flex items-center justify-center gap-2">
                  <MdRestaurant /> Calcular Dieta
                </button>
              </div>

              {dietaGenerada && (
                <div className="mt-5 p-4 bg-medical-50 rounded-xl border border-medical-100 animate-fade-in">
                  <div className="flex items-center gap-2 mb-2">
                    <MdPets className="text-medical-600" />
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display">Resumen</h3>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-gray-400">Paciente:</span> <span className="font-medium text-gray-800">{dietaGenerada.especie === 'perro' ? 'Perro' : 'Gato'} — {dietaGenerada.peso} kg</span></p>
                    <p><span className="text-gray-400">Requerimiento Energético:</span> <span className="font-semibold text-medical-700">{dietaGenerada.kcal} kcal/día</span></p>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-3 space-y-4">
              {dietaGenerada && (
                <>
                  <div className="card-medical p-5 animate-fade-in">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display mb-3">Raciones de Alimento Seco</h3>
                    <div className="space-y-2">
                      {dietaGenerada.raciones.map((r, i) => (
                        <div key={i} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-gray-800">{r.nombre}</p>
                            <p className="text-xs text-gray-400">{r.kcalPorGramo} kcal/g</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-medical-700">{r.gramos} g/día</p>
                            <p className="text-xs text-gray-400">~{Math.round(r.gramos / (dietaGenerada.especie === 'perro' ? 200 : 50))} tazas/día</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card-medical p-5 animate-fade-in">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display mb-3">Alimento Húmedo (Opcional)</h3>
                    <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{dietaGenerada.humedo.nombre}</p>
                        <p className="text-xs text-gray-400">Complemento del 30% de la dieta</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-medical-700">{dietaGenerada.humedo.latas} latas/día</p>
                      </div>
                    </div>
                  </div>

                  <div className="card-medical p-5 animate-fade-in">
                    <div className="flex items-center gap-2 mb-2">
                      <MdInfoOutline className="text-medical-500" />
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display">Notas</h3>
                    </div>
                    <ul className="space-y-1 text-xs text-gray-500 list-disc list-inside">
                      <li>Ajustar las porciones según la condición corporal del animal (1-9 escala)</li>
                      <li>Dividir la ración diaria en 2 comidas (mañana y noche)</li>
                      <li>Asegurar siempre agua fresca y limpia disponible</li>
                      <li>Estas son recomendaciones generales. Consultar con un veterinario para planes individualizados.</li>
                      {dietaGenerada.especie === 'gato' && (
                        <li>Los gatos son carnívoros obligados — asegurar suficiente proteína animal</li>
                      )}
                    </ul>
                  </div>
                </>
              )}

              {!dietaGenerada && (
                <div className="card-medical p-10 text-center animate-fade-in h-full flex items-center justify-center">
                  <div>
                    <MdRestaurant className="text-5xl text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">Complete los parámetros</p>
                    <p className="text-xs text-gray-400 mt-1">Ingrese especie, peso y etapa de vida para obtener un plan nutricional</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DietasPage;
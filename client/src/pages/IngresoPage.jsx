import { useForm } from 'react-hook-form';
import { registroConsulta } from '../api/registroDatos';
import { useMascotas } from '../context/MascotasContext';
import { Lateral } from '../components/Sidebar';
import { useToast } from '../components/Toast';
import { Checkbox, Label } from 'flowbite-react';
import { useEffect, useState } from 'react';
import { MdPets, MdOutlineMedicalServices } from 'react-icons/md';
import { FiUser, FiSave } from 'react-icons/fi';
import { formatRut } from '../utils/formatters';

function IngresoPage() {
  const [rut, setRut] = useState('');
  const { Tutores, getTutores } = useMascotas();
  const [rutValido, setRutValido] = useState(false);
  const { register, handleSubmit, setValue } = useForm();
  const [tutoresSimilares, setTutoresSimilares] = useState([]);
  const [ShowTutor, setShowTutor] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    getTutores();
  }, []);

  const onSubmit = async (values) => {
    try {
      const res = await registroConsulta(values);
      if (res.status === 201) {
        addToast('Consulta registrada con éxito', 'success');
        window.location.href = '/SalaDeEspera';
      }
    } catch (error) {
      addToast('Error al registrar la consulta', 'error');
    }
  };

  const handleRutChange = (event) => {
    const raw = event.target.value.replace(/[^\dkK]/g, '').toUpperCase();
    setRut(raw);
    setRutValido(validarRut(raw));
    setShowTutor(raw.length > 0);
    buscarTutoresSimilares(raw);
  };

  const rutDisplay = formatRut(rut);

  const validarRut = (rut) => {
    if (!rut || rut.length < 2) return false;
    const dv = rut.slice(-1).toUpperCase();
    const rutNumeros = rut.slice(0, -1);
    let suma = 0;
    let multiplicador = 2;
    for (let i = rutNumeros.length - 1; i >= 0; i--) {
      suma += parseInt(rutNumeros[i], 10) * multiplicador;
      multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }
    const dvEsperado = 11 - (suma % 11);
    if (dvEsperado === 10) return dv === 'K';
    if (dvEsperado === 11) return dv === '0';
    return dv == dvEsperado;
  };

  const buscarTutoresSimilares = (rut) => {
    const encontrados = Tutores?.tutores?.filter((t) => t.rutTutor?.startsWith(rut)) || [];
    setTutoresSimilares(encontrados);
  };

  const handleCheck = (rutTutor) => {
    const selected = tutoresSimilares.find((t) => t.rutTutor === rutTutor);
    if (selected) {
      setRut(rutTutor.replace(/[^\dkK]/g, '').toUpperCase());
      setValue('nombreTutor', selected.Nombre);
      setValue('correo', selected.Correo);
      setValue('celular', selected.Celular);
      setValue('direccion', selected.Direccion);
      setValue('existenciaTutor', true);
      setTutoresSimilares([]);
    }
  };

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-5xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Nueva Consulta</h1>
            <p className="page-subtitle">Registra un nuevo paciente en el sistema</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 animate-slide-up">
            <div className="card-medical p-6">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <FiUser className="text-medical-500" />
                Datos del Tutor
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="label-medical">RUT *</label>
                  <input
                    type="text"
                    value={rutDisplay}
                    maxLength={14}
                    onChange={handleRutChange}
                    className={`input-medical ${rutValido && rut ? 'border-green-400' : ''}`}
                    placeholder="12.345.678-9"
                  />
                  {rut && !rutValido && <p className="text-red-500 text-xs mt-1">RUT inválido</p>}
                  {ShowTutor && tutoresSimilares.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-white rounded-lg border border-gray-200 shadow-lg">
                      {tutoresSimilares.map((tutor) => (
                        <button
                          key={tutor._id}
                          type="button"
                          onClick={() => handleCheck(tutor.rutTutor)}
                          className="w-full text-left px-3 py-2 text-sm hover:bg-medical-50 text-gray-700 first:rounded-t-lg last:rounded-b-lg">
                          {tutor.rutTutor} — {tutor.Nombre}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="label-medical">Nombre *</label>
                  <input type="text" {...register('nombreTutor', { required: true })} className="input-medical" placeholder="Nombre completo" />
                </div>
                <div>
                  <label className="label-medical">Correo</label>
                  <input type="email" {...register('correo')} className="input-medical" placeholder="correo@ejemplo.com" />
                </div>
                <div>
                  <label className="label-medical">Celular</label>
                  <input type="text" {...register('celular')} className="input-medical" placeholder="+56 9 1234 5678" />
                </div>
                <div className="md:col-span-2">
                  <label className="label-medical">Dirección</label>
                  <input type="text" {...register('direccion')} className="input-medical" placeholder="Dirección del tutor" />
                </div>
              </div>
            </div>

            <div className="card-medical p-6">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <MdPets className="text-medical-500" />
                Datos del Paciente
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label-medical">RUT o Chip (Opcional)</label>
                  <input type="text" {...register('rutChip')} className="input-medical" placeholder="Identificador de la mascota" />
                </div>
                <div>
                  <label className="label-medical">Nombre *</label>
                  <input type="text" {...register('nombreMascota', { required: true })} className="input-medical" placeholder="Nombre de la mascota" />
                </div>
                <div>
                  <label className="label-medical">Especie</label>
                  <select {...register('especie')} className="input-medical">
                    <option value="">Seleccionar...</option>
                    <option value="Canino">Canino</option>
                    <option value="Felino">Felino</option>
                    <option value="Equino">Equino</option>
                    <option value="Roedor">Roedor</option>
                    <option value="Ave">Ave</option>
                    <option value="Reptil">Reptil</option>
                    <option value="Otra">Otra</option>
                  </select>
                </div>
                <div>
                  <label className="label-medical">Raza</label>
                  <input type="text" {...register('raza')} className="input-medical" placeholder="Raza" />
                </div>
                <div className="md:col-span-2">
                  <label className="label-medical">Antecedentes</label>
                  <textarea {...register('antecedentes')} rows={2} className="input-medical" placeholder="Antecedentes médicos relevantes..." />
                </div>
              </div>
            </div>

            <div className="card-medical p-6">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <MdOutlineMedicalServices className="text-medical-500" />
                Motivo de Consulta
              </h2>
              <div className="flex items-center gap-2 mb-4">
                <Checkbox id="existenciaTutor" {...register('existenciaTutor')} />
                <Label htmlFor="existenciaTutor" className="text-sm text-gray-600">Tutor existente</Label>
                <Checkbox id="existenciaMascota" {...register('existenciaMascota')} className="ml-4" />
                <Label htmlFor="existenciaMascota" className="text-sm text-gray-600">Mascota existente</Label>
              </div>
              <div>
                <label className="label-medical">Síntomas / Motivo *</label>
                <textarea
                  {...register('comentarios', { required: true })}
                  rows={3}
                  className="input-medical"
                  placeholder="Describe los síntomas o el motivo de la consulta..."
                />
              </div>
            </div>

            <button type="submit" className="btn-primary flex items-center gap-2">
              <FiSave className="text-sm" />
              Registrar Consulta
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default IngresoPage;
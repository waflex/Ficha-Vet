import { useEffect, useState } from 'react';
import { Lateral } from '../components/Sidebar';
import AgendarControlModal from '../components/AgendarControlModal';
import { useToast } from '../components/Toast';
import { useDatosM } from '../context/DatosMedicos';
import { useParams } from 'react-router-dom';
import { Spinner } from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { FinalizarFicha } from '../api/salaEspera';
import { MdPets, MdOutlineMedicalServices } from 'react-icons/md';
import { FiUser, FiPhone, FiMail, FiMapPin, FiSave, FiCalendar } from 'react-icons/fi';
import { BsCpu, BsHeartPulse } from 'react-icons/bs';

function FichaMedicaPage() {
  const { addToast } = useToast();
  const { obtenerDatosFiltrados, DatosMFiltrados } = useDatosM();
  const { user } = useAuth();
  const { id } = useParams();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    obtenerDatosFiltrados(id);
  }, [id, obtenerDatosFiltrados]);

  if (!DatosMFiltrados || !DatosMFiltrados.Fichas) {
    return (
      <div className="page-container">
        <Lateral />
        <div className="main-content flex items-center justify-center">
          <Spinner size="xl" />
        </div>
      </div>
    );
  }

  if (DatosMFiltrados.Fichas[0] === 'No encontrado') {
    addToast('Ficha no encontrada', 'error');
    window.location.href = '/SalaDeEspera';
    return null;
  }

  const { ID_Tutor, ID_Mascota } = DatosMFiltrados.Fichas;

  const handleFinalizar = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const form = e.target;
    const data = {
      Peso: form.Peso?.value || '',
      Tamaño: form.Tamaño?.value || '',
      Edad: form.Edad?.value || '',
      Diagnostico: form.diagnostico?.value || '',
      Temperatura: form.Temperatura?.value || '',
      FrecuenciaCardiaca: form.FrecuenciaCardiaca?.value || '',
      FrecuenciaRespiratoria: form.FrecuenciaRespiratoria?.value || '',
      CondicionCorporal: form.CondicionCorporal?.value || '',
      TipoExamen: form.TipoExamen?.value || '',
      PruebasDiagnosticas: form.PruebasDiagnosticas?.value || '',
      Tratamiento: form.Tratamiento?.value || '',
      Observaciones: form.Observaciones?.value || '',
      Mascota: ID_Mascota._id,
      Medico: user._id,
    };
    try {
      const res = await FinalizarFicha(data, id);
      if (res.status === 200) {
        addToast('Consulta finalizada correctamente', 'success');
        window.location.href = '/SalaDeEspera';
      }
    } catch (error) {
      addToast('Error al finalizar la consulta', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-5xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Ficha Médica</h1>
            <p className="page-subtitle">Atención y diagnóstico del paciente</p>
          </div>

          <form onSubmit={handleFinalizar} className="space-y-6 animate-slide-up">
            <div className="card-medical p-6">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <FiUser className="text-medical-500" />
                Datos del Tutor
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'RUT', value: ID_Tutor?.rutTutor, icon: FiUser },
                  { label: 'Nombre', value: ID_Tutor?.Nombre, icon: FiUser },
                  { label: 'Correo', value: ID_Tutor?.Correo, icon: FiMail },
                  { label: 'Teléfono', value: ID_Tutor?.Celular, icon: FiPhone },
                  { label: 'Dirección', value: ID_Tutor?.Direccion, icon: FiMapPin },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-0.5">{item.label}</p>
                    <p className="text-sm font-medium text-gray-900">{item.value || '—'}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-medical p-6">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <MdPets className="text-medical-500" />
                Datos del Paciente
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'RUT/Chip', value: ID_Mascota?.Rut_Ficha_Masc },
                  { label: 'Nombre', value: ID_Mascota?.Nombre },
                  { label: 'Especie', value: ID_Mascota?.Especie },
                  { label: 'Raza', value: ID_Mascota?.Raza },
                  { label: 'Sexo', value: ID_Mascota?.Sexo },
                  { label: 'Color', value: ID_Mascota?.Color },
                  { label: 'Antecedentes', value: ID_Mascota?.Antecedentes, full: true },
                ].map((item) => (
                  <div key={item.label} className={`bg-gray-50 rounded-lg p-3 ${item.full ? 'sm:col-span-2' : ''}`}>
                    <p className="text-xs text-gray-400 mb-0.5">{item.label}</p>
                    <p className="text-sm font-medium text-gray-900">{item.value || '—'}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-medical p-6">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <BsHeartPulse className="text-medical-500" />
                Evaluación Clínica
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { id: 'Peso', label: 'Peso (kg)', type: 'text' },
                  { id: 'Tamaño', label: 'Tamaño', type: 'text' },
                  { id: 'Edad', label: 'Edad', type: 'text' },
                  { id: 'Temperatura', label: 'Temperatura (°C)', type: 'text' },
                  { id: 'FrecuenciaCardiaca', label: 'Frecuencia Cardíaca (lpm)', type: 'text' },
                  { id: 'FrecuenciaRespiratoria', label: 'Frecuencia Resp. (rpm)', type: 'text' },
                ].map((field) => (
                  <div key={field.id}>
                    <label className="label-medical" htmlFor={field.id}>{field.label}</label>
                    <input id={field.id} name={field.id} type={field.type} className="input-medical" />
                  </div>
                ))}
                <div>
                  <label className="label-medical" htmlFor="CondicionCorporal">Condición Corporal</label>
                  <select id="CondicionCorporal" name="CondicionCorporal" className="input-medical">
                    <option value="">Seleccionar...</option>
                    <option value="Bajo peso">Bajo peso</option>
                    <option value="Ideal">Ideal</option>
                    <option value="Sobrepeso">Sobrepeso</option>
                    <option value="Obeso">Obeso</option>
                  </select>
                </div>
                <div>
                  <label className="label-medical" htmlFor="TipoExamen">Tipo de Examen</label>
                  <input id="TipoExamen" name="TipoExamen" type="text" className="input-medical" placeholder="Ej: General, Oftalmológico..." />
                </div>
              </div>
            </div>

            <div className="card-medical p-6">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display mb-4 flex items-center gap-2">
                <MdOutlineMedicalServices className="text-medical-500" />
                Diagnóstico y Tratamiento
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="label-medical" htmlFor="diagnostico">Diagnóstico *</label>
                  <textarea id="diagnostico" name="diagnostico" required rows={3} className="input-medical" placeholder="Descripción del diagnóstico..." />
                </div>
                <div>
                  <label className="label-medical" htmlFor="PruebasDiagnosticas">Pruebas Diagnósticas</label>
                  <textarea id="PruebasDiagnosticas" name="PruebasDiagnosticas" rows={2} className="input-medical" placeholder="Análisis, imágenes, etc." />
                </div>
                <div>
                  <label className="label-medical" htmlFor="Tratamiento">Tratamiento / Receta</label>
                  <textarea id="Tratamiento" name="Tratamiento" rows={2} className="input-medical" placeholder="Medicamentos, dosis, indicaciones..." />
                </div>
                <div>
                  <label className="label-medical" htmlFor="Observaciones">Observaciones</label>
                  <textarea id="Observaciones" name="Observaciones" rows={2} className="input-medical" placeholder="Notas adicionales..." />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
                {submitting ? (
                  <Spinner size="sm" />
                ) : (
                  <FiSave className="text-sm" />
                )}
                {submitting ? 'Guardando...' : 'Finalizar Consulta'}
              </button>
              <AgendarControlModal Mid={id} />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default FichaMedicaPage;
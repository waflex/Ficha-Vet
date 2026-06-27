import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { checkSetupStatus, initFirstUser } from '../api/setup';
import { Spinner } from 'flowbite-react';
import { MdPets } from 'react-icons/md';
import { formatRut, cleanRut } from '../utils/formatters';

function LoginPage() {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  const { logUser, errors: signError, fieldErrors, IsAuthenticated } = useAuth();
  const [needsSetup, setNeedsSetup] = useState(null);
  const [setupLoading, setSetupLoading] = useState(true);
  const [setupError, setSetupError] = useState('');
  const [setupSuccess, setSetupSuccess] = useState('');

  useEffect(() => {
    checkSetupStatus().then((data) => {
      setNeedsSetup(data.needsSetup);
      setSetupLoading(false);
    });
  }, []);

  const navigate = useNavigate();

  useEffect(() => {
    if (IsAuthenticated) {
      navigate('/Home');
    }
  }, [IsAuthenticated, navigate]);

  const onSetupSubmit = handleSubmit(async (data) => {
    setSetupError('');
    setSetupSuccess('');
    try {
      const res = await initFirstUser({
        rutUsuario: cleanRut(data.setupRut),
        Nombre: data.setupNombre,
        Contrasena: data.setupContrasena,
      });
      if (res.status === 201) {
        setSetupSuccess('Administrador creado. Redirigiendo...');
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (error) {
      setSetupError(error.response?.data?.message || 'Error al crear el administrador');
    }
  });

  if (setupLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-medical-600 via-medical-700 to-medical-900">
        <Spinner size="xl" />
      </div>
    );
  }

  const SetupForm = () => (
    <div className="min-h-screen bg-gradient-to-br from-medical-600 via-medical-700 to-medical-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl backdrop-blur-sm mb-4">
            <MdPets className="text-3xl text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white font-display">Ficha-Vet</h1>
          <p className="text-medical-200 mt-2">Sistema de Gestión Veterinaria</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-1 bg-medical-500 rounded-full mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 font-display">Configuración Inicial</h2>
            <p className="text-sm text-gray-500 mt-1">Crea el primer administrador del sistema</p>
          </div>

          {setupError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
              {setupError}
            </div>
          )}
          {setupSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm mb-4">
              {setupSuccess}
            </div>
          )}

          <form onSubmit={onSetupSubmit} className="space-y-4">
            <div>
              <label className="label-medical">RUT del Administrador</label>
                <input
                  type="text"
                  {...register('setupRut', { required: true })}
                  onChange={(e) => setValue('setupRut', formatRut(e.target.value), { shouldValidate: true })}
                  className="input-medical"
                  placeholder="12.345.678-9"
                />
                {errors.setupRut && <p className="text-red-500 text-xs mt-1">Campo requerido</p>}
            </div>
            <div>
              <label className="label-medical">Nombre Completo</label>
              <input
                type="text"
                {...register('setupNombre', { required: true })}
                className="input-medical"
                placeholder="Nombre Apellido"
              />
              {errors.setupNombre && <p className="text-red-500 text-xs mt-1">Campo requerido</p>}
            </div>
            <div>
              <label className="label-medical">Contraseña</label>
              <input
                type="password"
                {...register('setupContrasena', { required: true, minLength: 6 })}
                className="input-medical"
                placeholder="Mínimo 6 caracteres"
              />
              {errors.setupContrasena && (
                <p className="text-red-500 text-xs mt-1">Mínimo 6 caracteres</p>
              )}
            </div>
            <button type="submit" className="btn-primary w-full mt-2">
              Crear Administrador
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  if (needsSetup) return <SetupForm />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-600 via-medical-700 to-medical-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl backdrop-blur-sm mb-4">
            <MdPets className="text-3xl text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white font-display">Ficha-Vet</h1>
          <p className="text-medical-200 mt-2">Sistema de Gestión Veterinaria</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 animate-slide-up">
          <div className="text-center mb-6">
            <div className="w-12 h-1 bg-medical-500 rounded-full mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 font-display">Iniciar Sesión</h2>
          </div>

          {signError.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 space-y-1">
              {signError.map((error, i) => (
                <p key={i} className="text-red-600 text-sm">{error}</p>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit((data) => logUser({ ...data, rutUsuario: cleanRut(data.rutUsuario) }))} className="space-y-4">
            <div>
              <label className="label-medical" htmlFor="rutUsuario">RUT</label>
                <input
                  id="rutUsuario"
                  type="text"
                  {...register('rutUsuario', { required: true })}
                  onChange={(e) => setValue('rutUsuario', formatRut(e.target.value), { shouldValidate: true })}
                  className="input-medical"
                  placeholder="12.345.678-9"
                />
              {errors.rutUsuario && <p className="text-red-500 text-xs mt-1">Campo requerido</p>}
              {fieldErrors?.rutUsuario && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.rutUsuario}</p>
              )}
            </div>
            <div>
              <label className="label-medical" htmlFor="Contrasena">Contraseña</label>
              <input
                id="Contrasena"
                type="password"
                {...register('Contrasena', { required: true })}
                className="input-medical"
                placeholder="Ingresa tu contraseña"
              />
              {errors.Contrasena && <p className="text-red-500 text-xs mt-1">Campo requerido</p>}
              {fieldErrors?.Contrasena && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.Contrasena}</p>
              )}
            </div>
            <button type="submit" className="btn-primary w-full mt-2">
              Ingresar
            </button>
          </form>
        </div>

        <p className="text-center text-medical-200 text-xs mt-6">
          Instituto Profesional Valle Central &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
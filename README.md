# FichaVet · Práctica clínica supervisada

Aplicación web concebida para las prácticas de estudiantes de veterinaria de un instituto profesional: registrar mascotas y tutores, documentar la atención, organizar controles y recibir retroalimentación del docente.

La rama `develop` incluye una **demostración académica aislada**, construida en `demo/` con React, Vite, Express, MongoDB y pnpm. El prototipo histórico permanece en `master`; no debe desplegarse como servicio público sin una revisión adicional de autenticación y secretos.

## Funciones

- Registro de mascotas y tutores ficticios; historial y seguimiento. Microchip opcional, normalizado y único dentro de cada espacio de demo; admite entrada manual y lectores RFID compatibles en modo teclado USB/Bluetooth. La búsqueda exacta abre la ficha o propone registrar un paciente nuevo. El lector debe soportar el estándar del microchip; NFC del teléfono no sustituye a un lector ISO 11784/11785.
- Recepción integrada: seleccionar o registrar mascota y tutor en el nuevo ingreso, dejar motivo de consulta y pasar a sala de espera. Inicio explícito de la atención con asignación de box disponible y equipo docente/alumno de ejemplo; registro de resultados recibidos separado del plan de exámenes propuestos.
- Sala de espera y ficha clínica académica SOAP: anamnesis subjetiva, examen físico con mediciones opcionales, hipótesis para discusión y plan de exámenes, procedimientos y seguimiento. Sin inferencia automática ni rangos diagnósticos.
- Envío a revisión, estado “Requiere ajustes” con comentarios y validación académica por docente. Las fichas validadas quedan bloqueadas.
- Registro académico de medicamentos con indicaciones proporcionadas manualmente por el docente. No emite recetas ni recomienda dosis, diagnósticos o tratamientos.
- Agenda de controles vinculados a la ficha de origen y agendamiento independiente; selección de fecha y hora y categorías de exámenes simples o detallados; asistente emergente de apoyo a la documentación y revisión clínica.
- Login de demostración: `alumno/alumno`, `docente/docente`, `admin/admin`. No son credenciales de uso clínico real. Cada visitante tiene su espacio ficticio independiente, que dura 24 h.

## Asistente educativo

Con `GEMINI_API_KEY` en `.fichavet.env` (archivo local ignorado por Git), Gemini 3.5 Flash-Lite responde primero a temas académicos reconocidos. Si no hay clave, la consulta es clínica, el proveedor falla, excede la cuota o tarda demasiado, se usa el asistente local. La interfaz identifica el origen de cada respuesta.

Añade al final de `.fichavet.env`, **sin reemplazar las variables existentes**:

```dotenv
GEMINI_API_KEY=TU_CLAVE
GEMINI_ENABLED=1
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_DAILY_LIMIT=30
```

La clave se pasa únicamente al backend; el navegador nunca la recibe. El servidor clasifica preguntas y envía solamente temas académicos predeterminados, no texto original del usuario, fichas, pacientes, historiales ni datos de tutores. No realiza llamadas de herramientas. Limita respuestas a 512 tokens, 30 llamadas externas diarias por instancia (reinicio restablece contador), máximo dos concurrentes, caché por tema y día, timeout de 10 segundos y pausa de un minuto después de errores. Fijar `GEMINI_ENABLED=0` desactiva Gemini sin afectar la demo. No garantiza gratuidad si el proyecto de Google tiene facturación activa: utiliza la cuota gratuita o limita el gasto en Google AI Studio. [Modelo y documentación](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite).

Este asistente no sustituye al docente ni a un profesional veterinario. Ante una posible urgencia remite a atención veterinaria inmediata. No emite recetas ni recomendaciones clínicas individualizadas.

## Desarrollo local

Node.js 22.14+ y Corepack; pnpm 11.25.0 fijado, lockfile congelado, sin scripts de instalación de terceros.

```bash
cd demo
corepack pnpm install --frozen-lockfile --ignore-scripts
corepack pnpm test
corepack pnpm build
DEMO_MEMORY=1 SERVE_FRONTEND=1 corepack pnpm server
```

Abre http://localhost:4020/fichavet/. El modo memoria es únicamente local.

## Demo en VPS

Con Docker Engine/Compose v2, en una carpeta nueva:

```bash
git clone --branch develop https://github.com/waflex/Ficha-Vet.git fichavet-demo
cd fichavet-demo
bash deploy-demo.sh --nginx
```

Genera secretos en `.fichavet.env` local; inicia MongoDB en un volumen y red independientes, con cuenta de aplicación limitada a la base `fichavet_demo`; publica sólo el puerto de aplicación en localhost. El script opcional de Nginx respalda el vhost existente de jrtdev.cl, añade `/fichavet/` sin alterar `/inventario/`, comprueba `nginx -t` y recarga únicamente si es válido. Si falla, restaura el respaldo. En producción la sesión requiere HTTPS. No se importan bases ni se exponen puertos de MongoDB. La red privada sólo contiene datos ficticios; antes de usar datos reales deben añadirse TLS interno, autenticación y control de acceso institucional.

## TODO

- Usuarios reales con permisos por sede/curso, consentimiento de tutores y auditoría clínica. Panel administrativo para alta, edición, desactivación, restablecimiento de credenciales y roles; configuración por institución de alertas, temas, colores e identidad, y claves de IA propias cifradas en servidor con límites de consumo. El acceso público de demo nunca debe gestionar claves reales.
- Catálogo de medicamentos y nutrición mantenidos por docentes a partir de fuentes autorizadas, con revisión; no prescripción automática.
- Ampliar la IA docente privada a más temas, con fuentes autorizadas y cuotas persistentes para producción institucional.
- Pruebas de integración MongoDB y Docker en VPS; separación de colecciones para uso institucional real; exportaciones y copias de seguridad.
- Retomar la herramienta histórica MS-DOS de nutrición como proyecto separado, tras revisar licencia y lógica de cálculo.

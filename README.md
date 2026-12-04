# PetCare Veterinaria

Aplicación web para que los dueños de mascotas registren a sus peludos, agenden citas veterinarias, lleven el control de sus vacunas y consulten los servicios disponibles. Todo está en español y funciona sin backend: los datos se guardan en el navegador.

**Proyecto final** de la materia *Desarrollo de Aplicaciones Web en la Nube y Móviles* · CUCEI, Universidad de Guadalajara · Ciclo 2026B

- **Repositorio:** `<enlace al repositorio>`
- **Despliegue:** `<enlace de la app publicada>`
- **Video de evidencia:** `<enlace al video>`

## Descripción y problema que resuelve

Quienes tienen mascotas suelen llevar sus citas y vacunas en notas sueltas, chats o de memoria, y es fácil olvidar un refuerzo o una consulta. PetCare reúne todo en un solo lugar: el perfil de cada mascota, su agenda, su registro de vacunas y su historial médico, con un resumen en la pantalla de inicio.

## Integrantes y roles

| Integrante | Matrícula | Rol |
| --- | --- | --- |
| Karen Itzell Sanchez Rodriguez | 220934522 | `<por completar>` |
| Brayan Ernesto De los Santos Gonzáles | `<por completar>` | `<por completar>` |

**Profesor:** Zeus Emanuel Gutierrez Cobian

## Tecnologías utilizadas

- **React 19** y **TypeScript**
- **TanStack Start** y **TanStack Router** (rutas por archivos, con renderizado en servidor)
- **Vite** como herramienta de compilación
- **Tailwind CSS v4** y **shadcn/ui** (componentes de Radix UI)
- **lucide-react** para los íconos, **sonner** para los avisos, **react-day-picker** y **date-fns** para el calendario
- **Zod** para validar los datos del servidor
- **Vitest** y **Testing Library** para las pruebas
- **Lovable AI Gateway** para el asistente Petty-Bott

## Herramientas de IA utilizadas

- **Lovable:** generación y ajuste de la aplicación a partir de prompts.
- **Claude:** revisión del proyecto contra los requisitos, detección de pendientes y apoyo con el código y la documentación.
- **Petty-Bott (dentro de la app):** asistente que responde dudas generales de cuidado de mascotas mediante el AI Gateway de Lovable.

### Cómo se usó la IA

El prompt inicial pidió una app de gestión veterinaria con paleta pastel, fuentes Fredoka y Nunito, navegación lateral en escritorio y barra inferior en móvil, y un único almacén de datos compartido con persistencia en `localStorage`. A partir de ahí se avanzó por etapas:

1. Diseño general, almacén de datos con datos de ejemplo, Inicio y Servicios.
2. Reglas compartidas (horarios, estados de vacuna, validaciones) y formularios.
3. Mis mascotas, perfil de mascota, Mis citas, Agendar cita, Vacunas y Mi perfil.
4. Petty-Bott, con reglas locales de respaldo para cuando la IA no responde.
5. Revisión con IA de lo que faltaba frente a los requisitos del proyecto.

`<Pegar aquí los prompts principales que usaron, o resumirlos.>`

Petty-Bott tiene límites definidos en sus instrucciones: no da diagnósticos, no recomienda medicamentos ni dosis, y no da calendarios de vacunación. Ante síntomas sugiere acudir con un veterinario.

## Funcionalidades principales

- **Inicio:** saludo personalizado, contadores calculados (mascotas, próxima cita, vacunas pendientes, servicios), próximas citas y consejo de cuidado aleatorio.
- **Mis mascotas:** listado con búsqueda por nombre; agregar, editar y eliminar mascotas con validación.
- **Perfil de mascota:** datos, edad calculada desde la fecha de nacimiento, próxima cita, resumen de salud, vacunas, historial médico y citas.
- **Agendar cita:** flujo de cinco pasos (mascota, servicio, fecha, horario y motivo) con horarios que ocultan los ya ocupados.
- **Mis citas:** pestañas Próximas, Anteriores y Canceladas, filtros por estado y fecha, detalle, cancelar y marcar como completada.
- **Vacunas:** registro por mascota, estado de vacunación, tabla en escritorio y tarjetas en móvil.
- **Servicios:** catálogo con precios en MXN, detalle en ventana y botón para agendar con el servicio ya elegido.
- **Mi perfil:** datos personales, preferencias de notificaciones y cierre de sesión que restablece los datos de ejemplo.
- **Buscador** en la barra superior para mascotas y servicios.
- **Petty-Bott:** botón flotante con chat de consejos generales.
- **Diseño responsivo:** menú lateral en escritorio y barra inferior en móvil.

## Estructura del proyecto

```text
src/
├── routes/              # Una pantalla por archivo (TanStack Router)
│   ├── __root.tsx       # Estructura general, avisos y proveedor de datos
│   ├── index.tsx        # Inicio
│   ├── mascotas.index.tsx / mascotas.$id.tsx
│   ├── citas.index.tsx / citas.nueva.tsx
│   ├── vacunas.tsx
│   ├── servicios.tsx
│   └── perfil.tsx
├── components/
│   ├── layout/          # Menú, barra superior, buscador, pie de página y mini calendario
│   ├── mascotas/        # Formulario de mascota
│   ├── vacunas/         # Formulario de vacuna
│   └── ui/              # Componentes base de shadcn/ui
├── store/
│   ├── petcare-store.tsx  # Almacén único con persistencia en localStorage
│   ├── seed.ts            # Datos de ejemplo, servicios y consejos
│   ├── selectors.ts       # Cálculos y formato (edad, citas próximas, horarios, etc.)
│   ├── validaciones.ts    # Reglas de los formularios
│   └── types.ts
├── lib/                 # Petty-Bott (servidor y reglas locales) y utilidades
└── test/                # Pruebas con Vitest
```

Todas las pantallas leen y escriben en el mismo almacén (`usePetCare`); ninguna guarda su propia copia de los datos.

## Instalación y ejecución

Requisitos: Node.js 20 o superior y npm.

```sh
git clone <enlace-del-repositorio>
cd <nombre-del-repositorio>
npm install
npm run dev
```

Después abre la dirección que muestre la terminal (normalmente `http://localhost:5173`).

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación para producción |
| `npm run preview` | Vista previa de la compilación |
| `npm test` | Ejecuta las pruebas |
| `npm run lint` | Revisa el código |

Los datos se guardan en el `localStorage` del navegador. Para volver a los datos de ejemplo, usa **Cerrar sesión** en Mi perfil.

Petty-Bott usa el AI Gateway de Lovable, que necesita la variable `LOVABLE_API_KEY` en el servidor. Si no está disponible, el chat responde con sus reglas locales.

## Capturas de pantalla

`<Agregar capturas en escritorio (1280 px) y móvil (375 px) de: Inicio, Mis mascotas, Perfil de mascota, Agendar cita, Mis citas, Vacunas, Servicios, Mi perfil y Petty-Bott.>`

## Diagrama de funcionamiento

`<Agregar la imagen del diagrama de pantallas o el enlace a la página /diagrama.>`

## Conclusiones

`<Conclusión del equipo y, si lo piden, una por integrante.>`

# PetCare 🐾 — Gestión veterinaria para dueños de mascotas

Proyecto final de **Desarrollo de Aplicaciones Web en la Nube y Móviles** · CUCEI, Universidad de Guadalajara · Ciclo 2026B · Profesor: Zeus Emanuel Gutierrez Cobian.

## Descripción

PetCare es una aplicación web responsive (escritorio y móvil), toda en español, para que los dueños registren a sus mascotas, agenden citas veterinarias, lleven el control de sus vacunas y consulten los servicios disponibles. El acceso se realiza con Google y Supabase guarda los datos de cada cuenta en PostgreSQL, protegidos por Row Level Security.

## Problema que resuelve

La información de las mascotas suele estar dispersa (carnets en papel, mensajes, notas). PetCare la centraliza en una sola interfaz: quién es cada mascota, cuándo es su próxima cita, qué vacunas tiene registradas y cuánto cuesta cada servicio. Las fechas de vacunación las define siempre el veterinario; la app solo registra, no prescribe calendarios.

## Integrantes y rol

| Integrante | Rol |
| --- | --- |
| Karen Itzell Sanchez Rodriguez  | Organizacion y desarrollo de las pantallas con apoyo de la IA Lovable, creación de repositorio y "publicación de la app/pagina |
| Brayan Ernesto De los Santos Gonzáles | Cfreación y organzación de la estructura de la app. Edicion y organizacion de README, Diagrama, pdf y video demostrativo. Edición al diseño y manejo de errores|

## Tecnologías

- **TanStack Start** y **TanStack Router** (rutas por archivo en `src/routes`)
- **React**, **Vite** y **TypeScript**
- **Tailwind CSS** y componentes shadcn/ui (Radix)
- **Supabase** para autenticación con Google, PostgreSQL y persistencia por usuario
- **Vitest** para las pruebas
- Fuentes Fredoka y Nunito (Google Fonts) e iconos de **lucide-react**

## Herramientas de IA utilizadas

- **Lovable**: generó la base de la app (layout, store, Inicio, Servicios, formularios, reglas y base de Petty-Bott) con prompts en tres etapas.
- **Claude**: se usó para organizar y revisar el código generado anteriormente (borrador) y como apoyo para completar las conexiones entre las pagina.
- **Petty-Bott** (asistente dentro de la app): usa un modelo de lenguaje a través de una función de servidor; si no está disponible, responde con reglas locales. No da diagnósticos ni calendarios de vacunación.

### Resumen de los prompts principales

1. **Comienzo**: definió la app, la paleta pastel, la navegación, el store único de datos y construyó el layout, Inicio, Servicios y el pie de página.
2. **Páginas**: pidió Mis mascotas, Perfil de mascota, Agendar cita (pasos, horarios de 9:00 a 18:00 cada media hora, sin fechas pasadas), Mis citas, Vacunas y Mi perfil, con validaciones y datos sincronizados.
3. **Información**: pidió el asistente Petty-Bott, la página `/diagrama`, la revisión de calidad (confirmaciones, toasts, estados vacíos, responsive en 375 px y 1280 px) y este README.

## Funcionalidades

- **Inicio**: saludo, contadores calculados del store, próximas citas y consejo de cuidado aleatorio.
- **Mis mascotas**: tarjetas, búsqueda por nombre, agregar, editar y eliminar con confirmación (foto por URL o subida con vista previa).
- **Perfil de mascota**: datos, próxima cita, resumen de salud y pestañas Información, Vacunas, Historial médico y Citas, filtradas solo por esa mascota.
- **Agendar cita**: 5 pasos con validación, calendario sin fechas pasadas y horarios libres por media hora.
- **Mis citas**: pestañas Próximas, Anteriores y Canceladas, filtros por estado y fecha, detalle, cancelar con confirmación y "Marcar como completada".
- **Vacunas**: selector de mascota, estado de vacunación, historial (tabla en escritorio, tarjetas en móvil), registrar, editar y eliminar.
- **Servicios**: catálogo con detalle y acceso directo a agendar con el servicio preseleccionado.
- **Mi perfil**: datos editables con validación, preferencias persistentes y cierre de sesión de Google.
- **Petty-Bott**: chat flotante de consejos generales de cuidado.
- **Cómo funciona PetCare** (`/diagrama`): diagrama de pantallas y tabla de entradas y salidas de datos.

## Estructura del proyecto

```
src/
├── routes/            Páginas (TanStack Router): login, index, mascotas.index, mascotas.$id,
│                      citas.index, citas.nueva, vacunas, servicios, perfil, diagrama
├── components/
│   ├── layout/        Menú lateral, barra inferior, buscador, pie de página y mini calendario
│   ├── mascotas/      Formulario de mascota
│   ├── vacunas/       Formulario de vacuna
│   ├── ui/            Componentes base (shadcn/ui)
│   └── PettyBott.tsx  Chat flotante
├── store/             Context de sesión y store conectado a Supabase,
│                      selectores, tipos y validaciones
├── lib/supabase.ts    Cliente público de Supabase
└── supabase/migrations/ Esquema SQL, relaciones, políticas RLS y servicios iniciales
├── lib/               Reglas y servidor de Petty-Bott, utilidades
├── hooks/             use-hoy, use-mobile
└── test/              Pruebas de Vitest
```

## Configuración de Supabase

1. Crea un proyecto en Supabase y ejecuta el contenido de `supabase/migrations/20261203000000_petcare.sql` en el SQL Editor. La migración crea las tablas, las reglas RLS y el catálogo inicial de servicios.
2. En Supabase, copia la URL del proyecto y su clave pública `anon`/`publishable`. Agrégalas a Secrets de Replit con los nombres `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. No uses la clave `service_role` en el navegador.
3. En **Authentication → URL Configuration**, configura la URL pública de la aplicación y agrega las direcciones de desarrollo y producción a **Redirect URLs**, incluyendo `/login**` para permitir el parámetro de retorno.
4. En Google Cloud Console, crea credenciales OAuth de tipo **Web application**. Copia la URL de callback que muestra **Supabase → Authentication → Providers → Google** como URI de redirección autorizada en Google. En la misma pantalla de Supabase, habilita Google e introduce allí el Client ID y Client Secret de Google; nunca los agregues al código del frontend.
5. Reinicia la app. El primer acceso de Google crea automáticamente el perfil del usuario.

El catálogo inicial conserva los servicios que ya mostraba la aplicación. Las mascotas, citas y vacunas de demostración no se migran a las cuentas reales.

## Instalación y ejecución

```bash
git clone https://github.com/ka-2801/ProyectoFinal_PetCare-veterinaria.git
cd ProyectoFinal_PetCare-veterinaria
bun install
bun run dev      # servidor de desarrollo
bun run test     # pruebas
bun run build    # compilación de producción
```

> El asistente Petty-Bott usa el servicio de IA de Lovable cuando está disponible; sin él, responde con reglas locales y la app funciona igual.

## Capturas de pantalla

<!-- COMPLETAR: agrega capturas reales en docs/capturas/ y enlázalas aquí -->

| Pantalla | Captura |
| --- | --- |
| Inicio | _pendiente_ |
| Mis mascotas | _pendiente_ |
| Perfil de mascota | _pendiente_ |
| Agendar cita | _pendiente_ |
| Mis citas | _pendiente_ |
| Vacunas | _pendiente_ |
| Mi perfil | _pendiente_ |
| Petty-Bott | _pendiente_ |
| Cómo funciona PetCare | _pendiente_ |

## Despliegue

- Link de la aplicación: **[COMPLETAR]**
- Video de evidencia: **[COMPLETAR]**

## Conclusiones

[COMPLETAR: qué aprendieron, qué dificultades hubo (por ejemplo, completar el proyecto sin créditos de la herramienta de IA), cómo se verificó lo que generó la IA y qué mejorarían.]


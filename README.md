# PetCare Veterinaria

Crea una aplicación web responsive (escritorio y móvil) en React + Vite + TypeScript + Tailwind llamada "PetCare": gestión veterinaria para que los dueños registren mascotas, agenden citas, controlen vacunas y consulten servicios. Todo en español, sin backend: usa un contexto global de React (Context/Zustand) con persistencia en localStorage y datos de ejemplo precargados.

DISEÑO: moderno, limpio, amigable. Paleta pastel: durazno #FFC9B5 (primario), lila suave #D9CCF2 (secundario), amarillo mantequilla #FFF1B8 (acentos), azul cielo #BFE3F5, rosa pastel #FFD1DC, fondo crema #FFF9F4, tarjetas blancas, texto ciruela oscuro #3B3355. Títulos en Fredoka y textos/botones en Nunito (Google Fonts). Tarjetas blancas con esquinas muy redondeadas, sombras suaves, iconos de huellitas (lucide-react), botones consistentes. Usa 60% fondos crema/blanco, 30% colores pastel, 10% detalles.

NAVEGACIÓN (react-router): menú lateral en escritorio (Inicio, Mis mascotas, Mis citas, Vacunas, Servicios, Mi perfil, con logo PetCare con huella arriba). En móvil, barra inferior fija (Inicio, Mascotas, Citas, Perfil) con acceso a Vacunas y Servicios desde Inicio. Rutas: /, /mascotas, /mascotas/:id, /citas, /citas/nueva, /vacunas, /servicios, /perfil.

DATOS COMPARTIDOS (un único store, nunca datos independientes por página):
- Usuario: id, nombre, correo, teléfono, foto, preferencias {notificaciones, recordatorios}. Precarga "Karen Rodriguez".
- Mascotas: id, usuarioId, nombre, especie, raza, fechaNacimiento, sexo, peso, foto, notas. Precarga Choco (perro Criollo cafe, 11 años, 32kg) y Luna (gata Domestic Shorthair, 2 años, 5 kg), usando fotos de Unsplash.
- Servicios: id, nombre, descripción, precio (MXN), imagen: Consulta general $150, Vacunación $150, Desparasitación desde $100 a $350, Baño y estética $350, Revisión médica $300, Corte de uñas $200.
- Citas: id, mascotaId, servicioId, fecha, hora, motivo, estado (Pendiente, Confirmada, Cancelada, Completada). Precarga una cita de Choco (10 dic 2026, 11:00 a.m., Consulta general, Confirmada), una completada de Luna (15 nov 2026) y una cancelada.
- Vacunas: id, mascotaId, nombre, fechaAplicacion, proximaFecha, veterinario, observaciones, estado (Aplicada, Pendiente, Próxima).
La edad se calcula desde fechaNacimiento.

CONSTRUYE AHORA: el layout general (menú, barra superior con buscador y avatar), el store con datos de ejemplo, la página INICIO y la página SERVICIOS.
- Inicio: hero con saludo personalizado "¡Bienvenida, Karen!" e ilustración/foto de perro y gato, contadores calculados del store (mascotas registradas, cita próxima, vacunas pendientes, servicios), lista de "Próximas citas" (mascota, servicio, fecha, estado), consejo de cuidado aleatorio de una lista de 6 consejos, y botones: Agregar mascota, Agendar cita, Ver mis mascotas, Ver mis citas.
- Servicios: tarjetas con imagen, nombre, descripción, precio y botones "Ver detalles" (modal con descripción ampliada) y "Agendar servicio" (navega a /citas/nueva?servicio=ID para preseleccionarlo).

PIE DE PÁGINA en todas las páginas: "PetCare· Proyecto final de Desarrollo de Aplicaciones Web en la Nube y Móviles", Integrantes: Karen Itzell Sanchez Rodriguez (220934522) y Brayan Ernesto De los Santos Gonzáles, Profesor: Zeus Emanuel Gutierrez Cobian, Ciclo 2026B, CUCEI – Universidad de Guadalajara, y un mini calendario del mes actual con el día de hoy resaltado.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0a9796c1-b0c2-4721-b97f-8d21f4be16bf).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

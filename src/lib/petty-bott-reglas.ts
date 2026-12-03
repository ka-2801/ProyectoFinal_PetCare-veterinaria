/** Respuestas locales de Petty-Bott, para cuando la IA no está disponible. Nunca diagnostica ni da calendarios. */
const quitarAcentos = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const SINTOMAS = ["vomit", "diarrea", "sangr", "no come", "no quiere comer", "fiebre", "convuls", "cojea", "herida", "enferm", "dolor", "tos", "decaid", "intoxic", "veneno", "hinchad", "sintoma", "diagnost", "medicina", "medicamento", "dosis"];

const REGLAS: { claves: string[]; respuesta: string }[] = [
  {
    claves: ["vacuna", "refuerzo", "calendario", "esquema"],
    respuesta:
      "Las vacunas y sus fechas las define tu veterinario según la edad, especie y salud de tu mascota; yo no puedo darte un calendario. Lo que sí puedes hacer es registrar cada aplicación en la sección Vacunas para no perder la cuenta.",
  },
  {
    claves: ["comida", "comer", "aliment", "croqueta", "dieta", "premio"],
    respuesta:
      "Dale alimento adecuado para su especie, edad y tamaño, en porciones medidas y a horarios fijos. Evita chocolate, uvas, cebolla y ajo: son tóxicos para perros y gatos. Si quieres cambiar su dieta, hazlo poco a poco durante una semana.",
  },
  {
    claves: ["agua", "hidrat", "calor"],
    respuesta: "Mantén agua fresca y limpia siempre a su alcance, y cámbiala a diario. En días calurosos ofrécele sombra y evita los paseos al mediodía.",
  },
  {
    claves: ["bano", "banar", "pelo", "cepill", "estetica", "unas"],
    respuesta:
      "Cepillar su pelo varias veces por semana reduce nudos y pelo suelto. El baño suele bastar cada 3 o 4 semanas en perros, con shampoo para mascotas; los gatos casi no lo necesitan. Revisa sus uñas cada mes.",
  },
  {
    claves: ["paseo", "ejercicio", "jugar", "juego", "aburr"],
    respuesta: "El ejercicio diario mejora su ánimo y su peso. A los perros les ayudan los paseos y juegos de olfato; a los gatos, sesiones cortas de juego con cañas o pelotas y lugares altos para trepar.",
  },
  {
    claves: ["diente", "dental", "aliento", "sarro"],
    respuesta: "Cepilla sus dientes dos o tres veces por semana con pasta para mascotas (nunca la de personas). Los juguetes para morder también ayudan a reducir el sarro.",
  },
  {
    claves: ["pulga", "garrapata", "parasit", "desparasit"],
    respuesta: "Revisa su pelaje y orejas después de cada paseo. El producto y la frecuencia de desparasitación los indica tu veterinario según su peso; en Servicios puedes agendar una desparasitación.",
  },
  {
    claves: ["cachorro", "gatito", "nuevo", "adopt"],
    respuesta: "Con una mascota nueva, dale un espacio tranquilo, rutinas claras y mucha paciencia. Agenda una primera consulta general para que el veterinario la conozca y te oriente.",
  },
  {
    claves: ["cita", "agendar", "consulta"],
    respuesta: "Puedes agendar desde \"Agendar cita\": eliges mascota, servicio, fecha y horario, y la verás en Mis citas.",
  },
];

export const AVISO_PETTY = "Los consejos son generales; consulta siempre a tu veterinario";

export function respuestaLocal(pregunta: string): string {
  const texto = quitarAcentos(pregunta);
  if (SINTOMAS.some((s) => texto.includes(s))) {
    return "Eso que describes debe valorarlo un veterinario: yo no puedo dar diagnósticos ni recomendar medicamentos. Si lo notas decaído, con dolor o el problema continúa, llévalo a consulta lo antes posible. Puedes agendar una Consulta general desde \"Agendar cita\".";
  }
  const regla = REGLAS.find((r) => r.claves.some((c) => texto.includes(c)));
  if (regla) return regla.respuesta;
  return "Puedo darte consejos generales sobre alimentación, higiene, paseos, juego y cuidados diarios de perros y gatos. Cuéntame qué te gustaría saber. Para cualquier tema de salud, lo mejor es preguntarle a tu veterinario.";
}

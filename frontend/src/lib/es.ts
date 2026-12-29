const courseLabels: Record<string, string> = {
  "Section 1, Unit 1": "Sección 1, unidad 1",
  "Section 1, Unit 2": "Sección 1, unidad 2",
  "Section 1, Unit 3": "Sección 1, unidad 3",
  "Order at a café": "Pedir en una cafetería",
  "Order drinks": "Pedir bebidas",
  "Order food": "Pedir comida",
  "Be polite": "Ser amable",
  "At the table": "En la mesa",
  "Greet people and say goodbye": "Saludar y despedirse",
  "Say hello": "Saludar",
  "Share your name": "Decir tu nombre",
  "Say goodbye": "Despedirse",
  "Ask how it's going": "Preguntar cómo estás",
  "Say where you are from": "Decir de dónde eres",
  "Your country": "Tu país",
  "Languages": "Idiomas",
  "Where you live": "Dónde vives",
  "About you": "Sobre ti",
};

const achievements: Record<string, { title: string; description: string }> = {
  first_lesson: { title: "Primeros pasos", description: "Completa tu primera lección" },
  skill_master: { title: "Habilidad dominada", description: "Completa tu primera habilidad" },
  three_day_streak: { title: "Racha en marcha", description: "Mantén una racha de 3 días" },
  seven_day_streak: { title: "Una semana de práctica", description: "Mantén una racha de 7 días" },
  century_club: { title: "Club de los cien", description: "Gana 100 XP en total" },
  xp_500: { title: "Leyenda de XP", description: "Gana 500 XP en total" },
};

export function courseLabel(value: string): string {
  return courseLabels[value] ?? value;
}

export function achievementLabel(code: string, field: "title" | "description", fallback: string): string {
  return achievements[code]?.[field] ?? fallback;
}

export function exerciseTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    MULTIPLE_CHOICE: "Opción múltiple",
    FILL_BLANK: "Completa el espacio",
    TRANSLATE: "Traduce la frase",
    TYPE_ANSWER: "Escribe tu respuesta",
    MATCH_PAIRS: "Une las parejas",
  };
  return labels[type] ?? type.replaceAll("_", " ");
}

export function promptInSpanish(prompt: string): string {
  const fixed: Record<string, string> = {
    "Complete the farewell": "Completa la despedida",
    "Complete the greeting": "Completa el saludo",
    "Complete the question": "Completa la pregunta",
    "Complete the sentence": "Completa la oración",
    "Select the matching pairs": "Selecciona las parejas correspondientes",
  };
  if (fixed[prompt]) return fixed[prompt];

  let match = prompt.match(/^How do you say \"(.+)\"\?$/);
  if (match) return `¿Cómo se dice «${match[1]}»?`;
  match = prompt.match(/^Type this in Spanish: \"(.+)\"$/);
  if (match) return `Escribe esto en español: «${match[1]}»`;
  match = prompt.match(/^Write this in Spanish: (.+)$/);
  if (match) return `Escribe esto en español: ${match[1]}`;
  match = prompt.match(/^Write this in English: (.+)$/);
  if (match) return `Escribe esto en inglés: ${match[1]}`;
  match = prompt.match(/^Which one of these is \"(.+)\"\?$/);
  if (match) return `¿Cuál de estas opciones significa «${match[1]}»?`;
  return prompt;
}

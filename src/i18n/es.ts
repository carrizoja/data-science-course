import type { Dictionary } from "./en";

export const es: Dictionary = {
  languageName: "Español",
  skipToContent: "Ir al contenido",
  mainNavigation: "Principal",
  courseOutline: "Contenido del curso",

  homeTitle: "Aprende ciencia de datos desde tu primera línea de código",
  homeIntro:
    "Este curso es para personas que nunca han programado. Escribes y ejecutas Python en tu navegador, sin instalar nada ni crear una cuenta.",
  startCourse: "Empezar la primera lección",
  sampleCaption: "Esto es Python. Busca la temperatura más alta de una lista.",
  sampleOutput: "Resultado",
  learnTitle: "Qué vas a aprender",
  learnNow: "Empiezas con las bases de Python: guardar valores, tomar decisiones y repetir pasos.",
  learnLater:
    "El curso se publica módulo a módulo. Los próximos módulos tratan el trabajo con datos, la estadística y el aprendizaje automático.",
  noModules: "El primer módulo está en preparación. Vuelve pronto.",

  outlineIntro: "Cada barra muestra cuánto dura una parte. Puedes abrirlas en cualquier orden.",
  minutes: (count) => (count === 1 ? "1 minuto" : `${count} minutos`),
  gradedLab: "Laboratorio evaluado",
  quiz: "Cuestionario",

  continueCourse: "Continuar",
  courseCompleted: "Completaste todo lo publicado hasta ahora.",
  completed: "Completado",
  moduleCompleted: "Módulo completado",
  partsCompleted: (done, total) => `${done} de ${total} partes completadas`,
  stillToDo: "Falta",
  markCompleted: "Marcar como completada",
  markNotCompleted: "Marcar como no completada",
  lessonCompleted: "Completaste esta lección.",

  progressTitle: "Tu progreso",
  progressText:
    "Tu progreso y tu código se guardan solo en este navegador, en este dispositivo. Expórtalos para tener una copia o para pasarlos a otro dispositivo.",
  exportProgress: "Exportar progreso",
  importProgress: "Importar progreso",
  eraseProgress: "Borrar progreso",
  cancel: "Cancelar",
  importTitle: "¿Reemplazar tu progreso?",
  importText: "El progreso y el código del archivo reemplazarán todo lo guardado en este dispositivo.",
  importConfirm: "Reemplazar",
  imported: "Se importó tu progreso.",
  importInvalid: "Este archivo no es una exportación de progreso válida. Tu progreso no cambió.",
  importUnsupported: "Este archivo es de otra versión del curso. Tu progreso no cambió.",
  eraseTitle: "¿Borrar tu progreso?",
  eraseText: "Se eliminarán de este dispositivo tus partes completadas, tus resultados y tu código. No se puede deshacer.",
  eraseConfirm: "Borrar",
  erased: "Se borró tu progreso.",
  notSavedTitle: "Tu progreso no se guardará.",
  notSavedText: "Este navegador bloquea el almacenamiento o no tiene más espacio. Puedes usar todo el curso igualmente.",
  damagedTitle: "No se pudo leer tu progreso guardado.",
  damagedText:
    "El curso empezó de nuevo con el progreso vacío. Los datos ilegibles se conservan en este dispositivo hasta que borres o importes progreso.",
  manageProgress: "Administrar tu progreso",

  goalsTitle: "En esta lección vas a",
  practice: "Práctica",
  starterCode: "Código inicial",
  exerciseNeedsScript: "Activa JavaScript en tu navegador para ejecutar y comprobar este ejercicio.",
  quizNeedsScript: "Activa JavaScript en tu navegador para hacer este cuestionario.",
  notReady: "Esta parte todavía no está lista.",
  adjacentNavigation: "Anterior y siguiente",
  previous: "Anterior",
  next: "Siguiente",
  notTranslated: "Este módulo todavía no está disponible en español, por eso se muestra en inglés.",

  notFoundTitle: "Esta página no existe",
  notFoundText: "Es posible que la dirección sea incorrecta o que la página se haya movido.",
  goToOutline: "Ir al contenido del curso",
};

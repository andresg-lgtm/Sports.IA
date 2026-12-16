"use client";

// Voz de Sports.AI con lo que ya trae el navegador (sin servicios externos ni claves):
// - hablar(): lee en voz alta una respuesta del chat.
// - escuchar(): dicta lo que dice el deportista con el micrófono (Chrome, Edge y Android).
// La voz más natural, con agente que conversa, llega en la Capa 5 (ElevenLabs).

import { useSyncExternalStore } from "react";

const nada = () => () => {};

/** true si el navegador puede leer en voz alta. */
export function usePuedeHablar() {
  return useSyncExternalStore(nada, () => "speechSynthesis" in window, () => false);
}

type Reconocedor = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type ConstructorReconocedor = new () => Reconocedor;

function constructorReconocedor(): ConstructorReconocedor | null {
  const w = window as unknown as { SpeechRecognition?: ConstructorReconocedor; webkitSpeechRecognition?: ConstructorReconocedor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** true si el navegador puede dictar con el micrófono. */
export function usePuedeEscuchar() {
  return useSyncExternalStore(nada, () => constructorReconocedor() !== null, () => false);
}

// Estilo "asistente de película": voz masculina, grave, calmada y elegante.
// Usa las voces que ya trae cada computador o celular, así que puede sonar distinto en cada uno.
const VOCES_MASCULINAS = ["alvaro", "jorge", "gonzalo", "pablo", "raul", "dario", "diego", "tomas", "andres", "jose", "enrique", "carlos", "juan", "male", "hombre", "masculin"];

function vozEnEspanol(): SpeechSynthesisVoice | null {
  const voces = window.speechSynthesis.getVoices();
  const espanol = voces.filter((x) => x.lang.toLowerCase().startsWith("es"));
  for (const nombre of VOCES_MASCULINAS) {
    const v = espanol.find((x) => x.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(nombre));
    if (v) return v;
  }
  for (const idioma of ["es-ES", "es-CO", "es-419", "es-MX", "es-US"]) {
    const v = voces.find((x) => x.lang.replace("_", "-") === idioma);
    if (v) return v;
  }
  return voces.find((x) => x.lang.toLowerCase().startsWith("es")) ?? null;
}

/** Deja el texto listo para leerlo en voz alta: sin viñetas, símbolos ni emojis. */
function paraLeer(texto: string) {
  return texto
    .replace(/×/g, " por ")
    .replace(/·/g, ",")
    .replace(/•/g, "")
    .replace(/^\s*\d+\.\s/gm, "")
    .replace(/\[([^\]]+)\]/g, "$1")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\n+/g, ". ")
    .replace(/:\s*\./g, ":")
    .replace(/\.\s*\./g, ".");
}

/** Lee el texto en voz alta. Llama alTerminar cuando acaba o si se interrumpe. */
export function hablar(texto: string, alTerminar?: () => void) {
  if (!("speechSynthesis" in window)) return;
  const sintesis = window.speechSynthesis;
  sintesis.cancel();
  const frase = new SpeechSynthesisUtterance(paraLeer(texto));
  const voz = vozEnEspanol();
  if (voz) frase.voice = voz;
  frase.lang = voz?.lang ?? "es-CO";
  frase.rate = 0.98; // pausado y seguro
  frase.pitch = 0.8; // más grave
  frase.onend = () => alTerminar?.();
  frase.onerror = () => alTerminar?.();
  sintesis.speak(frase);
}

export function callar() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

/** Escucha una frase con el micrófono. Devuelve una función para detenerlo. */
export function escuchar(alOir: (texto: string) => void, alTerminar: () => void) {
  const Rec = constructorReconocedor();
  if (!Rec) {
    alTerminar();
    return () => {};
  }
  const rec = new Rec();
  rec.lang = "es-CO";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    const texto = e.results[0]?.[0]?.transcript ?? "";
    if (texto.trim()) alOir(texto.trim());
  };
  rec.onend = alTerminar;
  rec.onerror = alTerminar;
  rec.start();
  return () => rec.stop();
}

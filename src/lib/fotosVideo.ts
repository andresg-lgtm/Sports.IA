"use client";

// Saca fotos de un video dentro del navegador. El video nunca se sube: solo salen estas fotos.

export type FotosVideo = { fotos: string[]; duracion: number };

const ANCHO = 768;

function esperar(video: HTMLVideoElement, evento: "loadedmetadata" | "seeked", ms = 8000) {
  return new Promise<void>((ok, mal) => {
    const t = setTimeout(() => mal(new Error("tiempo")), ms);
    video.addEventListener(
      evento,
      () => {
        clearTimeout(t);
        ok();
      },
      { once: true },
    );
    video.addEventListener(
      "error",
      () => {
        clearTimeout(t);
        mal(new Error("formato"));
      },
      { once: true },
    );
  });
}

/** Algunos videos (como los .webm grabados en el navegador) no dicen su duración: se la pedimos saltando al final. */
async function asegurarDuracion(video: HTMLVideoElement) {
  if (Number.isFinite(video.duration) && video.duration > 0) return;
  video.currentTime = 1e9;
  await esperar(video, "seeked");
  video.currentTime = 0;
  await esperar(video, "seeked");
}

/** Lee cuánto dura el video (en segundos). */
export async function duracionVideo(archivo: File): Promise<number> {
  const url = URL.createObjectURL(archivo);
  const video = document.createElement("video");
  video.preload = "metadata";
  video.muted = true;
  video.src = url;
  try {
    await esperar(video, "loadedmetadata");
    await asegurarDuracion(video);
    return Number.isFinite(video.duration) ? video.duration : 0;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Toma `cantidad` fotos repartidas a lo largo del video. */
export async function sacarFotos(archivo: File, cantidad = 12): Promise<FotosVideo> {
  const url = URL.createObjectURL(archivo);
  const video = document.createElement("video");
  video.preload = "auto";
  video.muted = true;
  video.playsInline = true;
  video.src = url;
  try {
    await esperar(video, "loadedmetadata");
    await asegurarDuracion(video);
    const duracion = video.duration;
    if (!Number.isFinite(duracion) || duracion <= 0 || !video.videoWidth) throw new Error("formato");
    const escala = Math.min(1, ANCHO / video.videoWidth);
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(video.videoWidth * escala);
    lienzo.height = Math.round(video.videoHeight * escala);
    const ctx = lienzo.getContext("2d");
    if (!ctx) throw new Error("lienzo");
    const fotos: string[] = [];
    for (let i = 0; i < cantidad; i++) {
      video.currentTime = Math.min(duracion - 0.05, ((i + 0.5) * duracion) / cantidad);
      await esperar(video, "seeked");
      ctx.drawImage(video, 0, 0, lienzo.width, lienzo.height);
      fotos.push(lienzo.toDataURL("image/jpeg", 0.7));
    }
    return { fotos, duracion };
  } finally {
    URL.revokeObjectURL(url);
  }
}

"use client";

// Front de Sports.AI: bienvenida, inicio de sesión con WorkOS, perfil (calendario) y chat con IA.
// El chat le pregunta al servidor qué responder en /api/chat. La voz llega en la Capa 5 (ElevenLabs).
// Con sesión iniciada, cada chat se guarda en Supabase (Capa 3) y se puede abrir o borrar después.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type CSSProperties, type KeyboardEvent } from "react";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { Logo, s } from "./ui";
import PerfilForm from "./PerfilForm";
import { guardarDatosPerfil, useDatosPerfil } from "@/lib/perfil";
import { duracionVideo, sacarFotos } from "@/lib/fotosVideo";
import { medir } from "@/lib/metricas";
import dynamic from "next/dynamic";
import { abrirConversacion, borrarConversacion, guardarConversacion, listarConversaciones, type ResumenChat } from "@/app/conversaciones";

type Perfil = { name: string; email: string; cal: boolean };
type Enlace = { label: string; url: string };
type Foto = { src: string; alt: string; credito: string; fuente: string };
type Mensaje = { role: "user" | "bot"; text: string; links?: Enlace[]; img?: Foto | null; galeria?: Foto[] };
/** 125 segundos → "2:05" */
function minutos(seg: number) {
  const t = Math.round(seg);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

type Respuesta = {
  msg: { role: "bot"; text: string; links: Enlace[]; img: Foto | null; galeria?: Foto[] };
  mode: string | null;
  stage: string | null;
  ctx: Record<string, unknown>;
  chips: string[];
};

// Pestañas de arriba: cada una trae preguntas recomendadas que se le envían a la IA.
const TEMAS = [
  { id: "para-ti", nombre: "Para ti", preguntas: ["Arma mi rutina para ganar velocidad", "¿Qué como antes de un partido?", "¿Qué guayos me sirven?", "¿Cómo sé si tengo pie plano?"] },
  { id: "rutinas", nombre: "Rutinas", preguntas: ["Arma mi rutina para ganar velocidad", "Dame una rutina de fuerza sin gimnasio", "¿Cómo caliento bien en 10 minutos?", "Plan de resistencia para 4 semanas"] },
  { id: "recuperacion", nombre: "Recuperación", preguntas: ["¿Qué estiramientos hago después de entrenar?", "¿Cuánto debo dormir para rendir mejor?", "Me duelen las piernas al otro día, ¿qué hago?", "¿Cuántos días de descanso necesito a la semana?"] },
  { id: "nutricion", nombre: "Nutrición", preguntas: ["¿Qué como antes de un partido?", "¿Qué como después de entrenar?", "¿Cuánta agua debo tomar al día?", "Dame ideas de meriendas saludables"] },
  { id: "calzado", nombre: "Calzado", preguntas: ["¿Qué guayos me sirven?", "¿Cómo sé si tengo pie plano?", "¿Cada cuánto cambio mis tenis de correr?", "¿Cómo evito las ampollas en los pies?"] },
];

// El micrófono de Max solo funciona en el navegador, así que no se arma en el servidor.
const BotonVoz = dynamic(() => import("./BotonVoz"), { ssr: false });

export default function SportsApp() {
  const { user, loading } = useAuth();
  const datos = useDatosPerfil(user?.id ?? null);
  const [invitado, setInvitado] = useState(false);

  const nombre = user ? [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email.split("@")[0] : "";
  const perfil: Perfil | null = user && datos ? { name: nombre, email: user.email, cal: datos.cal } : null;

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [entrada, setEntrada] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [tema, setTema] = useState(TEMAS[0].id);
  const temaActual = TEMAS.find((t) => t.id === tema) ?? TEMAS[0];
  // Animación de pestañas: la burbuja azul se desliza y las preguntas entran desde el lado del movimiento.
  const [direccion, setDireccion] = useState(1);
  const tabsRef = useRef<HTMLElement>(null);
  const [burbuja, setBurbuja] = useState<{ left: number; width: number } | null>(null);

  function elegirTema(id: string) {
    const antes = TEMAS.findIndex((t) => t.id === tema);
    const despues = TEMAS.findIndex((t) => t.id === id);
    setDireccion(despues >= antes ? 1 : -1);
    setTema(id);
    if (id !== tema) medir("pestana_tocada", { tema: id });
  }
  const [modo, setModo] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<string | null>(null);
  const [ctx, setCtx] = useState<Record<string, unknown>>({});
  const listaRef = useRef<HTMLDivElement>(null);
  const [chatId, setChatId] = useState<string | null>(null);
  // Análisis de video del partido.
  const archivoRef = useRef<HTMLInputElement>(null);
  const [video, setVideo] = useState<{ archivo: File; duracion: number } | null>(null);
  const [quienSoy, setQuienSoy] = useState("");
  const [avisoVideo, setAvisoVideo] = useState("");
  const [estadoVideo, setEstadoVideo] = useState("");
  const [misChats, setMisChats] = useState<ResumenChat[]>([]);
  const userId = user?.id ?? null;

  // Pone la burbuja debajo de la pestaña elegida (y la reacomoda si cambia el tamaño).
  useLayoutEffect(() => {
    const nav = tabsRef.current;
    if (!nav) return;
    const medirBurbuja = () => {
      const activa = nav.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (activa) setBurbuja({ left: activa.offsetLeft, width: activa.offsetWidth });
    };
    medirBurbuja();
    const obs = new ResizeObserver(medirBurbuja);
    obs.observe(nav);
    return () => obs.disconnect();
  }, [tema, userId, invitado, datos]);

  // Trae los chats guardados de quien inició sesión.
  useEffect(() => {
    if (!userId) return;
    let vigente = true;
    listarConversaciones().then((l) => {
      if (vigente) setMisChats(l);
    });
    return () => {
      vigente = false;
    };
  }, [userId]);

  async function abrirChat(id: string) {
    const guardados = await abrirConversacion(id);
    if (!guardados) return;
    nuevoChat();
    setChatId(id);
    setMensajes(guardados);
  }

  async function borrarChat(id: string, titulo: string) {
    if (!window.confirm(`¿Borrar la conversación "${titulo}"? No se puede recuperar.`)) return;
    if (await borrarConversacion(id)) {
      medir("chat_borrado", {});
      setMisChats((l) => l.filter((c) => c.id !== id));
      if (chatId === id) nuevoChat();
    }
  }

  useEffect(() => {
    const el = listaRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mensajes, escribiendo, chips]);

  // Qué pantalla mostrar.
  const cargando = loading || (user && datos === undefined);
  const pantalla = cargando ? "cargando" : user ? (datos ? "chat" : "perfil") : invitado ? "chat" : "bienvenida";

  function nuevoChat() {
    setChatId(null);
    setMensajes([]);
    setEntrada("");
    setChips([]);
    setModo(null);
    setEtapa(null);
    setCtx({});
  }

  async function enviar(texto: string, origen: "escrita" | "sugerencia" | "chip" = "escrita") {
    const t = texto.trim();
    if (!t || escribiendo) return;
    medir("pregunta_enviada", { origen, tema });
    const conPregunta: Mensaje[] = [...mensajes, { role: "user", text: t }];
    setMensajes(conPregunta);
    setEntrada("");
    setChips([]);
    setEscribiendo(true);
    try {
      const [res] = await Promise.all([
        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: t, mode: modo, stage: etapa, ctx, tema, historial: mensajes.slice(-10).map((m) => ({ role: m.role, text: m.text })) }),
        }),
        new Promise((r) => setTimeout(r, 600)),
      ]);
      if (!res.ok) throw new Error("respuesta no válida");
      const r = (await res.json()) as Respuesta;
      const completo: Mensaje[] = [...conPregunta, { role: "bot", text: r.msg.text, links: r.msg.links, img: r.msg.img, galeria: r.msg.galeria }];
      setMensajes(completo);
      setModo(r.mode);
      setEtapa(r.stage);
      setCtx(r.ctx);
      setChips(r.chips);
      guardar(completo);
    } catch {
      setMensajes((m) => [...m, { role: "bot", text: "Uy, no pude conectarme. Revisa tu internet e inténtalo otra vez." }]);
    } finally {
      setEscribiendo(false);
    }
  }

  /** Guarda el chat en Supabase sin hacer esperar al deportista (solo con sesión iniciada). */
  function guardar(completo: Mensaje[]) {
    if (!userId) return;
    guardarConversacion(chatId, completo).then((id) => {
      if (!id) return;
      setChatId(id);
      listarConversaciones().then(setMisChats);
    });
  }

  async function elegirVideo(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setAvisoVideo("");
    setVideo(null);
    try {
      const duracion = await duracionVideo(archivo);
      if (duracion > 300) {
        setAvisoVideo("Ese video dura más de 5 minutos. Recórtalo a un clip de máximo 3 minutos con tus jugadas.");
        return;
      }
      setVideo({ archivo, duracion });
    } catch {
      setAvisoVideo("No pude abrir ese video. Prueba con un video .mp4.");
    }
  }

  async function analizarVideo() {
    if (!video || escribiendo) return;
    const quien = quienSoy.trim();
    if (!quien) {
      setAvisoVideo("Cuéntame quién eres en el video, por ejemplo: soy el 20 del equipo blanco.");
      return;
    }
    const { archivo, duracion } = video;
    const conPregunta: Mensaje[] = [...mensajes, { role: "user", text: `🎥 Analiza mi partido (clip de ${minutos(duracion)}). ${quien}` }];
    setMensajes(conPregunta);
    setVideo(null);
    setQuienSoy("");
    setAvisoVideo("");
    setChips([]);
    setEscribiendo(true);
    let respuesta: string;
    try {
      setEstadoVideo("Sacando fotos de tu video…");
      const { fotos } = await sacarFotos(archivo, 12);
      setEstadoVideo("Estoy viendo tu partido… puede tardar hasta un minuto.");
      const res = await fetch("/api/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ descripcion: quien, duracion, fotos }),
      });
      const r = (await res.json()) as { text?: string; error?: string };
      respuesta = r.text ?? r.error ?? "No pude analizar el video. Inténtalo otra vez.";
      medir("video_analizado", { duracion_seg: Math.round(duracion), exito: res.ok && Boolean(r.text) && !r.text?.startsWith("Uy,") });
    } catch {
      medir("video_analizado", { duracion_seg: Math.round(duracion), exito: false });
      respuesta = "No pude analizar el video. Revisa tu internet o prueba con un video .mp4 más corto.";
    }
    const completo: Mensaje[] = [...conPregunta, { role: "bot", text: respuesta }];
    setMensajes(completo);
    setEstadoVideo("");
    setEscribiendo(false);
    guardar(completo);
  }

  function alPresionar(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      enviar(entrada);
    }
  }

  // Lista de chats guardados: va en el panel izquierdo (computador) y en la pantalla vacía (celular).
  function listaChats() {
    return (
      <ul className={`${s.historyList} ph-no-capture`}>
        {misChats.map((c) => (
          <li key={c.id} className={`${s.historyItem} ${c.id === chatId ? s.historyOn : ""}`}>
            <button type="button" className={s.historyOpen} onClick={() => abrirChat(c.id)} aria-current={c.id === chatId ? "true" : undefined}>
              <span className={s.historyTitle}>{c.titulo}</span>
              <span className={s.historyDate}>{new Date(c.actualizado).toLocaleDateString("es-CO", { day: "numeric", month: "short" })}</span>
            </button>
            <button type="button" className={s.historyDel} aria-label={`Borrar ${c.titulo}`} onClick={() => borrarChat(c.id, c.titulo)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></svg>
            </button>
          </li>
        ))}
      </ul>
    );
  }

  const saludo = perfil?.name ? perfil.name.split(" ")[0] : "deportista";
  const inicial = perfil?.name ? perfil.name.charAt(0).toUpperCase() : "D";

  return (
    <div className={s.page}>
      <div className={s.phone}>
        {pantalla === "cargando" && null}

        {pantalla === "bienvenida" && (
          <div className={s.welcome}>
            <div className={s.regHead}>
              <Logo size={128} />
              <h1>
                Bienvenido a <span className={s.brand}>Sports</span>
                <span className={s.accent}>.AI</span>
              </h1>
              <p>Tu asistente de alto rendimiento con IA: rutinas, recuperación, nutrición y calzado en un chat.</p>
            </div>
            <a className={s.cta} href="/sign-in">
              Iniciar sesión
            </a>
            <a className={s.secondary} href="/sign-up">
              Crear cuenta
            </a>
            <div className={s.regFoot} style={{ justifyContent: "center" }}>
              <button type="button" className={s.linkBtn} onClick={() => setInvitado(true)}>
                Probar sin cuenta
              </button>
            </div>
            <p className={s.muted} style={{ textAlign: "center", fontSize: 12 }}>
              Entra con tu correo o con Google.
            </p>
          </div>
        )}

        {pantalla === "perfil" && user && (
          <div className={s.reg}>
            <div className={s.regHead}>
              <Logo size={88} />
              <h1>¡Hola, {nombre.split(" ")[0]}!</h1>
              <p>Ya casi. Si quieres, conecta tu calendario y entra a entrenar.</p>
            </div>
            <div className={s.accountRow}>
              <span>Tu cuenta</span>
              <span>{user.email}</span>
            </div>
            <PerfilForm inicial={null} textoBoton="Guardar y entrar" alGuardar={(d) => guardarDatosPerfil(user.id, d)} />
          </div>
        )}

        {pantalla === "chat" && (
          <div className={s.chatLayout}>
            <aside className={s.side} aria-label="Tus conversaciones">
              <button type="button" className={s.sideNew} onClick={nuevoChat}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                Nuevo chat
              </button>
              <p className={s.sideTitle}>Tus conversaciones</p>
              {!userId ? (
                <p className={s.sideEmpty}>
                  <a href="/sign-in">Inicia sesión</a> para guardar tus chats.
                </p>
              ) : misChats.length === 0 ? (
                <p className={s.sideEmpty}>Aquí aparecerán tus chats guardados.</p>
              ) : (
                listaChats()
              )}
            </aside>
            <div className={s.main}>
            <header className={s.header}>
              <div className={s.logoRow}>
                <Logo size={36} />
                <span className={s.brand}>
                  Sports<span className={s.accent}>.AI</span>
                </span>
              </div>
              <div className={s.logoRow}>
                <button type="button" className={s.iconBtn} onClick={nuevoChat} aria-label="Nuevo chat">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                </button>
                {user ? (
                  <Link className={s.iconBtn} href="/mi-cuenta" aria-label="Mi cuenta">
                    <span className={s.avatar}>{inicial}</span>
                  </Link>
                ) : (
                  <a className={s.iconBtn} href="/sign-in" aria-label="Iniciar sesión">
                    <span className={s.avatar}>{inicial}</span>
                  </a>
                )}
              </div>
            </header>

            <nav className={s.tabs} aria-label="Temas recomendados" ref={tabsRef}>
              {burbuja && <span className={s.tabPill} style={{ transform: `translateX(${burbuja.left}px)`, width: burbuja.width }} aria-hidden="true" />}
              {TEMAS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`${s.tab} ${t.id === tema ? s.tabOn : ""}`}
                  aria-pressed={t.id === tema}
                  onClick={() => {
                    elegirTema(t.id);
                    // Con el chat empezado, las recomendaciones salen encima de la caja de texto.
                    if (mensajes.length > 0) setChips(t.preguntas);
                  }}
                >
                  {t.nombre}
                </button>
              ))}
            </nav>

            <div className={`${s.list} ph-no-capture`} ref={listaRef} aria-live="polite">
              {mensajes.length === 0 && !escribiendo && (
                <div className={s.empty}>
                  <div className={s.emptyHead}>
                    <h1>¿En qué te ayudo hoy, {saludo}?</h1>
                    <p className={s.muted}>Habla conmigo como con tu entrenador: pregúntame lo que quieras de deporte.</p>
                  </div>
                  <p className={s.sugTitle}>Recomendado · {temaActual.nombre}</p>
                  <div key={tema} className={`${s.sugGrid} ${s.slideIn}`} style={{ "--dir": direccion } as CSSProperties}>
                    {temaActual.preguntas.map((x) => (
                      <button key={x} type="button" className={s.sug} onClick={() => enviar(x, "sugerencia")}>
                        {x}
                      </button>
                    ))}
                  </div>
                  {userId && misChats.length > 0 && (
                    <section className={`${s.history} ${s.historyMobile}`} aria-label="Tus conversaciones">
                      <p className={s.sugTitle}>Tus conversaciones</p>
                      {listaChats()}
                    </section>
                  )}
                </div>
              )}

              {mensajes.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className={s.userMsg}>
                    {m.text}
                  </div>
                ) : (
                  <div key={i} className={s.botRow}>
                    <div className={s.botAvatar} aria-hidden="true">
                      AI
                    </div>
                    <div className={s.botBody}>
                      <div className={s.botText}>{m.text}</div>
                      {m.img && (
                        <figure className={s.photo}>
                          <Image className={s.photoImg} src={m.img.src} alt={m.img.alt} width={640} height={480} sizes="(max-width: 480px) 80vw, 360px" />
                          <figcaption className={s.photoCap}>
                            Foto de referencia: {m.img.alt}.{" "}
                            <a href={m.img.fuente} target="_blank" rel="noopener noreferrer">
                              {m.img.credito}
                            </a>
                          </figcaption>
                        </figure>
                      )}
                      {m.galeria && m.galeria.length > 0 && (
                        <div className={s.galeria}>
                          {m.galeria.map((f) => (
                            <figure key={f.src} className={s.comida}>
                              <Image className={s.comidaImg} src={f.src} alt={f.alt} width={480} height={360} sizes="(max-width: 480px) 40vw, 180px" />
                              <figcaption className={s.comidaCap}>
                                <b>{f.alt}</b>
                                <a href={f.fuente} target="_blank" rel="noopener noreferrer">
                                  {f.credito}
                                </a>
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      )}
                      {m.links && m.links.length > 0 && (
                        <div className={s.links}>
                          {m.links.map((l) => (
                            <a key={l.url} className={s.lnk} href={l.url} target="_blank" rel="noopener noreferrer">
                              {l.label} ↗
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ),
              )}

              {escribiendo && (
                <div className={s.botRow}>
                  <div className={s.botAvatar} aria-hidden="true">
                    AI
                  </div>
                  <div className={s.typing}>
                    <span className={s.srOnly}>Sports.AI está escribiendo</span>
                    <span className={s.balonCaja} aria-hidden="true">
                      <svg className={s.balon} width="22" height="22" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10.5" fill="#0b1120" stroke="#3FD0FF" strokeWidth="1.5" />
                        <polygon points="12,8 15.8,10.8 14.4,15.2 9.6,15.2 8.2,10.8" fill="#3FD0FF" />
                        <path d="M12 8V1.8M15.8 10.8l5.9-1.9M14.4 15.2l3.6 5M9.6 15.2l-3.6 5M8.2 10.8L2.3 8.9" stroke="#3FD0FF" strokeWidth="1.3" strokeLinecap="round" />
                        <path d="M6.2 5.6a8.2 8.2 0 0 1 4.6-2.2" stroke="#2F7BFF" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                      </svg>
                      <span className={s.balonSombra} />
                    </span>
                    {estadoVideo && <span className={s.typingText}>{estadoVideo}</span>}
                  </div>
                </div>
              )}
            </div>

            {chips.length > 0 && !escribiendo && (
              <div key={chips.join("|")} className={`${s.chips} ${s.slideIn}`} style={{ "--dir": direccion } as CSSProperties}>
                {chips.map((c) => (
                  <button key={c} type="button" className={s.chip} onClick={() => enviar(c, "chip")}>
                    {c}
                  </button>
                ))}
              </div>
            )}

            {(video || avisoVideo) && !escribiendo && (
              <div className={`${s.videoPanel} ph-no-capture`}>
                {video && (
                  <>
                    <p className={s.videoName}>
                      🎥 {video.archivo.name} · {minutos(video.duracion)}
                    </p>
                    <input
                      className={s.composerInput}
                      value={quienSoy}
                      onChange={(e) => setQuienSoy(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") analizarVideo();
                      }}
                      placeholder="¿Quién eres en el video? Ej: soy el 20 del equipo blanco"
                      aria-label="Quién eres en el video"
                      maxLength={200}
                      autoFocus
                    />
                    <div className={s.videoActions}>
                      <button type="button" className={s.videoGo} onClick={analizarVideo}>
                        Analizar mi partido
                      </button>
                      <button
                        type="button"
                        className={s.linkBtn}
                        onClick={() => {
                          setVideo(null);
                          setAvisoVideo("");
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                    <p className={s.hint}>Tu video no se sube: la app toma 12 fotos y solo esas se envían a la IA. Sube solo videos tuyos o con permiso de quienes salen.</p>
                  </>
                )}
                {avisoVideo && (
                  <p className={s.videoAviso} role="alert">
                    {avisoVideo}
                  </p>
                )}
              </div>
            )}

            <div className={s.composer}>
              <input ref={archivoRef} type="file" accept="video/*" hidden onChange={elegirVideo} />
              <button type="button" className={s.attach} onClick={() => archivoRef.current?.click()} disabled={escribiendo} aria-label="Subir video de mi partido" title="Subir video de mi partido">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="6" width="14" height="12" rx="2" />
                  <path d="M16 10l6-3v10l-6-3z" />
                </svg>
              </button>
              <BotonVoz />
              <input
                className={s.composerInput}
                aria-label="Escribe tu mensaje a Sports.AI"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                onKeyDown={alPresionar}
                placeholder="Escribe tu mensaje…"
                maxLength={500}
              />
              <button type="button" className={s.send} onClick={() => enviar(entrada)} disabled={escribiendo} aria-label="Enviar mensaje">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </button>
            </div>
            </div>
          </div>
        )}
      </div>
      <p className={s.footer}>© 2026 Sports.AI · Hecho en NEXT</p>
    </div>
  );
}

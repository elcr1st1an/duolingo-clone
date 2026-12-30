"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, AdminOverview, User } from "@/lib/api";
import { useUserStore } from "@/store/useUserStore";

type Tab = "students" | "classes" | "content";
const inputClass = "w-full rounded-xl border-2 border-duo-swan bg-duo-bg px-3 py-2.5 text-sm font-semibold text-duo-eel";
const buttonClass = "rounded-xl bg-duo-green px-4 py-2.5 text-sm font-extrabold text-white shadow-duo-green disabled:opacity-50";

export default function AdminPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const [data, setData] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<Tab>("students");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try { setData(await api.getAdminOverview()); }
    catch (cause) {
      if (cause instanceof Error && cause.message.includes("403")) router.replace("/");
      else setError("No se pudo cargar el panel. Vuelve a intentarlo.");
    }
  }
  useEffect(() => { if (user?.role === "student") router.replace("/"); }, [user, router]);
  useEffect(() => { refresh(); }, []);

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await refresh(); setNotice(message); }
    catch (cause) { setError(cause instanceof Error ? cause.message.replace(/^API \d+: /, "") : "No se pudo guardar."); }
    finally { setBusy(false); }
  }

  if (!data) return <div className="pt-24 text-center font-extrabold text-duo-wolf">Cargando administración…</div>;
  const skillOptions = data.units.flatMap((unit) => unit.skills.map((skill) => ({ id: skill.id, label: `${unit.title} · ${skill.title}` })));
  const lessonOptions = data.units.flatMap((unit) => unit.skills.flatMap((skill) => skill.lessons.map((lesson) => ({ id: lesson.id, label: `${unit.title} · ${skill.title} · ${lesson.title}` }))));

  return <section className="mx-auto max-w-5xl py-6 pb-16">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-extrabold uppercase tracking-widest text-duo-blue">Lingo para docentes</p><h1 className="mt-1 text-3xl font-extrabold text-duo-eel">Administración</h1><p className="mt-1 text-sm text-duo-wolf">Estudiantes, grupos y contenido del curso.</p></div>
      <div className="flex flex-wrap gap-2">{[["Estudiantes", data.totals.students], ["Grupos", data.totals.classes], ["Unidades", data.totals.units], ["Lecciones", data.totals.lessons]].map(([label, value]) => <div key={String(label)} className="rounded-2xl border border-duo-swan bg-duo-card px-3 py-2 text-center"><strong className="block text-lg text-duo-eel">{value}</strong><span className="text-[10px] font-extrabold uppercase text-duo-wolf">{label}</span></div>)}</div>
    </header>
    <nav className="mb-5 flex gap-2 overflow-x-auto border-b-2 border-duo-swan pb-2">{([["students", "Estudiantes"], ["classes", "Cursos y secciones"], ["content", "Contenido"]] as [Tab, string][]).map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`rounded-xl px-4 py-2 font-extrabold ${tab === key ? "bg-duo-blue/10 text-duo-blue" : "text-duo-wolf hover:bg-duo-snow"}`}>{label}</button>)}</nav>
    {error && <p role="alert" className="mb-4 rounded-xl bg-duo-red/10 p-3 text-sm font-bold text-duo-red-dark">{error}</p>}
    {notice && <p role="status" className="mb-4 rounded-xl bg-duo-green/10 p-3 text-sm font-bold text-duo-green-dark">{notice}</p>}

    {tab === "students" && <div className="overflow-hidden rounded-2xl border border-duo-swan bg-duo-card"><div className="border-b border-duo-swan px-4 py-3"><h2 className="font-extrabold text-duo-eel">Estudiantes registrados</h2><p className="text-xs text-duo-wolf">Los perfiles de demostración no aparecen en esta lista.</p></div>{data.students.length ? <div className="divide-y divide-duo-swan">{data.students.map((student) => <StudentRow key={student.id} student={student} classes={data.classes} busy={busy} onSave={(classId, number) => run(() => api.updateStudent(student.id, classId, number), "Datos del estudiante actualizados.")} />)}</div> : <p className="p-6 text-sm text-duo-wolf">Aún no hay estudiantes con cuentas reales. Comparte <strong>lingo.x.net.do/registro</strong>.</p>}</div>}

    {tab === "classes" && <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"><CreateClass busy={busy} onCreate={(course, section) => run(() => api.createClass(course, section), "Grupo creado. Ya aparecerá en el registro.")} /><div className="rounded-2xl border border-duo-swan bg-duo-card"><h2 className="border-b border-duo-swan px-4 py-3 font-extrabold text-duo-eel">Cursos y secciones</h2>{data.classes.length ? <ul className="divide-y divide-duo-swan">{data.classes.map((item) => <li key={item.id} className="flex items-center justify-between px-4 py-3"><span className="font-bold text-duo-eel">{item.course_name}</span><span className="rounded-lg bg-duo-blue/10 px-3 py-1 text-xs font-extrabold text-duo-blue">{item.section_name}</span></li>)}</ul> : <p className="p-4 text-sm text-duo-wolf">Crea el primer grupo, por ejemplo «4.º Informática · A».</p>}</div></div>}

    {tab === "content" && <div className="grid gap-5 lg:grid-cols-2"><CreateUnit busy={busy} onCreate={(input) => run(() => api.createUnit(input), "Unidad creada.")} /><CreateSkill units={data.units} busy={busy} onCreate={(input) => run(() => api.createSkill(input), "Habilidad creada.")} /><CreateLesson skills={skillOptions} busy={busy} onCreate={(input) => run(() => api.createLesson(input), "Lección creada.")} /><CreateExercise lessons={lessonOptions} busy={busy} onCreate={(input) => run(() => api.createExercise(input), "Ejercicio agregado.")} /><Curriculum units={data.units} onRename={(kind, id, current) => { const title = window.prompt("Nuevo título", current)?.trim(); if (title && title !== current) void run(() => api.renameContent(kind, id, title), "Título actualizado."); }} /></div>}
  </section>;
}

function StudentRow({ student, classes, busy, onSave }: { student: User & { email: string | null; course_name: string | null; section_name: string | null }; classes: AdminOverview["classes"]; busy: boolean; onSave: (classId: number | null, number: string) => Promise<void> }) {
  const [classId, setClassId] = useState(student.class_group_id ? String(student.class_group_id) : "");
  const [number, setNumber] = useState(student.student_number || "");
  return <div className="grid gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_180px_125px_auto] sm:items-center"><div className="min-w-0"><p className="truncate font-extrabold text-duo-eel">{student.display_name}</p><p className="truncate text-xs text-duo-wolf">{student.email} · {student.student_number || "sin número"}</p></div><select value={classId} onChange={(event) => setClassId(event.target.value)} className={inputClass}><option value="">Sin asignar</option>{classes.map((item) => <option key={item.id} value={item.id}>{item.course_name} · {item.section_name}</option>)}</select><input aria-label={`Número de lista de ${student.display_name}`} value={number} onChange={(event) => setNumber(event.target.value)} placeholder="N.º de lista" className={inputClass} /><button disabled={busy} onClick={() => onSave(classId ? Number(classId) : null, number)} className="text-sm font-extrabold text-duo-blue">Guardar</button></div>;
}

function CreateClass({ busy, onCreate }: { busy: boolean; onCreate: (course: string, section: string) => Promise<void> }) {
  const [course, setCourse] = useState(""); const [section, setSection] = useState("");
  return <form onSubmit={(event) => { event.preventDefault(); void onCreate(course, section); }} className="grid gap-3 rounded-2xl border border-duo-swan bg-duo-card p-4"><h2 className="font-extrabold text-duo-eel">Crear grupo</h2><label className="grid gap-1 text-xs font-extrabold text-duo-wolf">Curso<input required value={course} onChange={(e) => setCourse(e.target.value)} placeholder="4.º Informática" className={inputClass} /></label><label className="grid gap-1 text-xs font-extrabold text-duo-wolf">Sección<input required value={section} onChange={(e) => setSection(e.target.value)} placeholder="A" className={inputClass} /></label><button disabled={busy} className={buttonClass}>Crear sección</button></form>;
}

function CreateUnit({ busy, onCreate }: { busy: boolean; onCreate: (input: { title: string; description: string; color_theme: string }) => Promise<void> }) {
  const [title, setTitle] = useState(""); const [description, setDescription] = useState("");
  return <form onSubmit={(event) => { event.preventDefault(); void onCreate({ title, description, color_theme: "green" }); }} className="grid gap-3 rounded-2xl border border-duo-swan bg-duo-card p-4"><h2 className="font-extrabold text-duo-eel">Nueva unidad</h2><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" className={inputClass} /><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descripción" className={inputClass} /><button disabled={busy} className={buttonClass}>Agregar unidad</button></form>;
}

function CreateSkill({ units, busy, onCreate }: { units: AdminOverview["units"]; busy: boolean; onCreate: (input: { unit_id: number; title: string; icon_name: string; description: string }) => Promise<void> }) {
  const [unitId, setUnitId] = useState(""); const [title, setTitle] = useState("");
  return <form onSubmit={(event) => { event.preventDefault(); void onCreate({ unit_id: Number(unitId), title, icon_name: "book", description: "" }); }} className="grid gap-3 rounded-2xl border border-duo-swan bg-duo-card p-4"><h2 className="font-extrabold text-duo-eel">Nueva habilidad</h2><select required value={unitId} onChange={(e) => setUnitId(e.target.value)} className={inputClass}><option value="">Unidad…</option>{units.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" className={inputClass} /><button disabled={busy || !units.length} className={buttonClass}>Agregar habilidad</button></form>;
}

function CreateLesson({ skills, busy, onCreate }: { skills: Array<{ id: number; label: string }>; busy: boolean; onCreate: (input: { skill_id: number; title: string; xp_reward: number }) => Promise<void> }) {
  const [skillId, setSkillId] = useState(""); const [title, setTitle] = useState(""); const [xp, setXp] = useState("10");
  return <form onSubmit={(event) => { event.preventDefault(); void onCreate({ skill_id: Number(skillId), title, xp_reward: Number(xp) }); }} className="grid gap-3 rounded-2xl border border-duo-swan bg-duo-card p-4"><h2 className="font-extrabold text-duo-eel">Nueva lección</h2><select required value={skillId} onChange={(e) => setSkillId(e.target.value)} className={inputClass}><option value="">Habilidad…</option>{skills.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" className={inputClass} /><input required type="number" min="1" max="500" value={xp} onChange={(e) => setXp(e.target.value)} aria-label="XP de la lección" className={inputClass} /><button disabled={busy || !skills.length} className={buttonClass}>Agregar lección</button></form>;
}

function CreateExercise({ lessons, busy, onCreate }: { lessons: Array<{ id: number; label: string }>; busy: boolean; onCreate: (input: { lesson_id: number; type: string; prompt: string; correct_answer: string; payload: Record<string, unknown> }) => Promise<void> }) {
  const [lessonId, setLessonId] = useState(""); const [type, setType] = useState("TYPE_ANSWER"); const [prompt, setPrompt] = useState(""); const [answer, setAnswer] = useState(""); const [payload, setPayload] = useState("{}");
  return <form onSubmit={(event) => { event.preventDefault(); try { void onCreate({ lesson_id: Number(lessonId), type, prompt, correct_answer: answer, payload: JSON.parse(payload) }); } catch { window.alert("El contenido de opciones debe ser JSON válido."); } }} className="grid gap-3 rounded-2xl border border-duo-swan bg-duo-card p-4"><h2 className="font-extrabold text-duo-eel">Nuevo ejercicio</h2><select required value={lessonId} onChange={(e) => setLessonId(e.target.value)} className={inputClass}><option value="">Lección…</option>{lessons.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select><select value={type} onChange={(e) => setType(e.target.value)} className={inputClass}><option value="TYPE_ANSWER">Escribir respuesta</option><option value="MULTIPLE_CHOICE">Opción múltiple</option><option value="TRANSLATE">Traducir</option><option value="FILL_BLANK">Completar espacio</option><option value="MATCH_PAIRS">Unir parejas</option></select><input required value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Pregunta o instrucción" className={inputClass} /><input required value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Respuesta correcta" className={inputClass} /><textarea value={payload} onChange={(e) => setPayload(e.target.value)} aria-label="Opciones del ejercicio en JSON" className={`${inputClass} min-h-24 font-mono text-xs`} /><button disabled={busy || !lessons.length} className={buttonClass}>Agregar ejercicio</button></form>;
}

function Curriculum({ units, onRename }: { units: AdminOverview["units"]; onRename: (kind: "units" | "skills" | "lessons", id: number, current: string) => void }) {
  return <div className="rounded-2xl border border-duo-swan bg-duo-card p-4 lg:col-span-2"><h2 className="mb-3 font-extrabold text-duo-eel">Estructura actual · selecciona un nombre para editarlo</h2><div className="grid gap-3 md:grid-cols-2">{units.map((unit) => <article key={unit.id} className="rounded-xl border border-duo-swan p-3"><button onClick={() => onRename("units", unit.id, unit.title)} className="font-extrabold text-duo-eel hover:text-duo-blue">{unit.title} ✎</button>{unit.skills.map((skill) => <div key={skill.id} className="ml-3 mt-2 border-l-2 border-duo-green pl-3 text-sm text-duo-wolf"><button onClick={() => onRename("skills", skill.id, skill.title)} className="font-bold text-duo-eel hover:text-duo-blue">{skill.title} ✎</button>{skill.lessons.map((lesson) => <p key={lesson.id} className="ml-2 mt-1"><button onClick={() => onRename("lessons", lesson.id, lesson.title)} className="hover:text-duo-blue">{lesson.title} ✎</button> · {lesson.exercises_count} ejercicios</p>)}</div>)}</article>)}</div></div>;
}

import { NextRequest, NextResponse } from "next/server";
import { execute, ensureDatabase, one, pool, rows } from "@/lib/server/db";
import type { DbRow } from "@/lib/server/db";
import { adminEmailAllowed, adminSetupTokenMatches, clearFailedLogins, createSession, currentSessionUser, hashPassword, loginIsLocked, recordFailedLogin, revokeSession, safeUser, sessionCookie, verifyPassword } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REGEN_SECONDS = 30 * 60;
const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
const error = (status: number, detail: unknown) => json({ detail }, status);
const todayIso = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
async function databaseToday(): Promise<string> {
  const row = await one("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS today");
  return String(row?.today || todayIso()).slice(0, 10);
}

async function heartElapsedSeconds(userId: number): Promise<number> {
  const row = await one(
    "SELECT GREATEST(0, TIMESTAMPDIFF(SECOND, last_heart_lost_at, NOW())) AS elapsed_seconds FROM users WHERE id=?",
    [userId],
  );
  return Number(row?.elapsed_seconds ?? 0);
}

function parsePayload(value: unknown): Record<string, unknown> {
  if (typeof value === "string") {
    try { return JSON.parse(value) as Record<string, unknown>; } catch { return {}; }
  }
  return (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
}

async function getUser(userId: number, lock = false): Promise<DbRow | null> {
  const user = await one(`SELECT * FROM users WHERE id = ?${lock ? " FOR UPDATE" : ""}`, [userId]);
  if (!user) return null;
  const today = await databaseToday();
  const lastActive = user.last_active_date ? String(user.last_active_date).slice(0, 10) : null;
  if (lastActive || Number(user.streak) || Number(user.longest_streak)) {
    // Repair streaks inflated by the old UTC-vs-MySQL date comparison using
    // the actual distinct activity dates, including the user's best run.
    const activityDays = await rows("SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') AS activity_date FROM daily_activity WHERE user_id=? AND activity_date<=CURDATE() ORDER BY activity_date DESC", [userId]);
    let correctStreak = 0;
    let longestStreak = 0;
    let run = 0;
    let previousDate: string | null = null;
    let currentRunClosed = false;
    for (const activity of activityDays) {
      const date = String(activity.activity_date).slice(0, 10);
      const consecutive = previousDate !== null && daysBetween(date, previousDate) === 1;
      run = consecutive ? run + 1 : 1;
      longestStreak = Math.max(longestStreak, run);
      if (previousDate === null) {
        correctStreak = daysBetween(date, today) <= 1 ? 1 : 0;
      } else if (correctStreak > 0 && !currentRunClosed) {
        if (consecutive) correctStreak = run;
        else currentRunClosed = true;
      }
      previousDate = date;
    }
    if (Number(user.streak) !== correctStreak || Number(user.longest_streak) !== longestStreak) {
      await execute("UPDATE users SET streak=?,longest_streak=? WHERE id=?", [correctStreak, longestStreak, userId]);
      user.streak = correctStreak;
      user.longest_streak = longestStreak;
      await execute("DELETE ua FROM user_achievements ua JOIN achievements a ON a.id=ua.achievement_id WHERE ua.user_id=? AND a.requirement_type='streak' AND a.requirement_value>?", [userId, longestStreak]);
    }
  }
  if (Number(user.hearts) < Number(user.max_hearts) && user.last_heart_lost_at) {
    // DATETIME values returned by MySQL have no timezone. Compare them with
    // MySQL NOW() so cPanel's database timezone cannot refill hearts early.
    const elapsed = await heartElapsedSeconds(userId);
    const gained = Math.floor(elapsed / REGEN_SECONDS);
    if (gained > 0) {
      const hearts = Math.min(Number(user.max_hearts), Number(user.hearts) + gained);
      await execute(
        "UPDATE users SET hearts=?, last_heart_lost_at=IF(? < max_hearts, TIMESTAMPADD(SECOND, ?, last_heart_lost_at), NULL) WHERE id=?",
        [hearts, hearts, gained * REGEN_SECONDS, userId],
      );
      user.hearts = hearts;
      if (hearts >= Number(user.max_hearts)) user.last_heart_lost_at = null;
    }
  }
  return user;
}

async function userOut(user: DbRow) {
  const activity = await one("SELECT xp_earned FROM daily_activity WHERE user_id = ? AND activity_date = CURDATE()", [user.id]);
  return {
    id: Number(user.id), username: user.username, display_name: user.display_name, avatar_emoji: user.avatar_emoji,
    email: user.email || null, role: user.role || "student", first_name: user.first_name || "", last_name: user.last_name || "",
    student_number: user.student_number || "", class_group_id: user.class_group_id ? Number(user.class_group_id) : null,
    is_demo: Boolean(user.is_demo),
    streak: Number(user.streak), longest_streak: Number(user.longest_streak), total_xp: Number(user.total_xp),
    hearts: Number(user.hearts), max_hearts: Number(user.max_hearts), gems: Number(user.gems),
    daily_xp_goal: Number(user.daily_xp_goal), xp_today: Number(activity?.xp_earned ?? 0),
    last_active_date: user.last_active_date ? String(user.last_active_date).slice(0, 10) : null,
  };
}

async function progressFor(userId: number, skillId: number) {
  let progress = await one("SELECT * FROM user_skill_progress WHERE user_id = ? AND skill_id = ?", [userId, skillId]);
  if (!progress) {
    await execute("INSERT IGNORE INTO user_skill_progress (user_id, skill_id, status) VALUES (?, ?, 'locked')", [userId, skillId]);
    progress = await one("SELECT * FROM user_skill_progress WHERE user_id = ? AND skill_id = ?", [userId, skillId]);
  }
  return progress;
}

async function evaluateAchievements(user: DbRow): Promise<void> {
  const [skills, lessons] = await Promise.all([
    one("SELECT COUNT(*) AS n FROM user_skill_progress WHERE user_id = ? AND status = 'completed'", [user.id]),
    one("SELECT COUNT(*) AS n FROM user_lesson_completions WHERE user_id = ?", [user.id]),
  ]);
  const achievements = await rows("SELECT * FROM achievements");
  for (const achievement of achievements) {
    const stats: Record<string, number> = {
      streak: Number(user.streak), total_xp: Number(user.total_xp),
      skills_completed: Number(skills?.n ?? 0), lessons_completed: Number(lessons?.n ?? 0),
    };
    if ((stats[String(achievement.requirement_type)] ?? 0) >= Number(achievement.requirement_value)) {
      await execute("INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, ?)", [user.id, achievement.id]);
    }
  }
}

function normalizedAnswer(value: unknown) { return String(value ?? "").trim().toLocaleLowerCase(); }

async function handle(request: NextRequest): Promise<NextResponse> {
  await ensureDatabase();
  const url = new URL(request.url);
  const route = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "");
  const method = request.method.toUpperCase();
  if (route === "auth/classes" && method === "GET") {
    return json(await rows("SELECT id, course_name, section_name FROM class_groups ORDER BY course_name, section_name"));
  }
  if (route === "auth/me" && method === "GET") {
    const signedIn = await currentSessionUser(request);
    return signedIn ? json({ user: safeUser(signedIn) }) : error(401, "Inicia sesión para continuar");
  }
  if (route === "auth/register" && method === "POST") {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const firstName = String(body.first_name || "").trim();
    const lastName = String(body.last_name || "").trim();
    const password = String(body.password || "");
    const studentNumber = String(body.student_number || "").trim();
    const classGroupId = body.class_group_id ? Number(body.class_group_id) : null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !firstName || !lastName || password.length < 8) return error(400, "Completa nombre, apellido y correo; la contraseña debe tener al menos 8 caracteres.");
    const usernameBase = email.split("@")[0].toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 60) || "estudiante";
    const username = `${usernameBase}-${Date.now().toString(36).slice(-5)}`;
    const connection = await pool.getConnection();
    let createdId = 0;
    try {
      await connection.beginTransaction();
      const [existing] = await connection.query<any[]>("SELECT id FROM users WHERE email=? LIMIT 1 FOR UPDATE", [email]);
      if (existing[0]) { await connection.rollback(); return error(409, "Ese correo ya tiene una cuenta."); }
      if (classGroupId) {
        const [classRows] = await connection.query<any[]>("SELECT id FROM class_groups WHERE id=?", [classGroupId]);
        if (!classRows[0]) { await connection.rollback(); return error(400, "El curso seleccionado ya no está disponible."); }
      }
      const [created] = await connection.execute<any>("INSERT INTO users (username, display_name, first_name, last_name, email, password_hash, student_number, class_group_id, role, is_demo, avatar_emoji) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'student', FALSE, '🦉')", [username, `${firstName} ${lastName}`, firstName, lastName, email, await hashPassword(password), studentNumber || null, classGroupId]);
      createdId = Number(created.insertId);
      // New learners should be able to begin the first skill immediately.
      const [firstSkills] = await connection.query<any[]>("SELECT s.id FROM skills s JOIN units u ON u.id=s.unit_id ORDER BY u.order_index, s.order_index, s.id LIMIT 1");
      if (firstSkills[0]) {
        await connection.execute("INSERT INTO user_skill_progress (user_id, skill_id, status) VALUES (?, ?, 'available')", [createdId, Number(firstSkills[0].id)]);
      }
      await connection.commit();
    } catch (cause) {
      await connection.rollback();
      throw cause;
    } finally { connection.release(); }
    const newUser = await one("SELECT * FROM users WHERE id=?", [createdId]);
    const token = await createSession(createdId);
    const response = json({ user: safeUser(newUser!), role: "student", teacher_activation_available: adminEmailAllowed(email) });
    response.headers.set("Set-Cookie", sessionCookie(token));
    return response;
  }
  if (route === "auth/login" && method === "POST") {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (await loginIsLocked(email)) return error(429, "Demasiados intentos. Espera 15 minutos y vuelve a probar.");
    const candidate = await one("SELECT * FROM users WHERE email=? AND is_demo=FALSE LIMIT 1", [email]);
    if (!candidate?.password_hash || !await verifyPassword(password, String(candidate.password_hash))) {
      await recordFailedLogin(email);
      return error(401, "Correo o contraseña incorrectos.");
    }
    await clearFailedLogins(email);
    const token = await createSession(Number(candidate.id));
    const response = json({ user: safeUser(candidate) });
    response.headers.set("Set-Cookie", sessionCookie(token));
    return response;
  }
  if (route === "auth/logout" && method === "POST") {
    await revokeSession(request);
    const response = json({ ok: true });
    response.headers.set("Set-Cookie", sessionCookie("", 0));
    return response;
  }
  const signedIn = await currentSessionUser(request);
  if (!signedIn && process.env.NODE_ENV === "production") return error(401, "Inicia sesión para continuar");
  const userId = signedIn ? Number(signedIn.id) : Math.max(1, Number(request.headers.get("x-user-id") || 1));
  let user: DbRow | null;

  if (route === "auth/activate-teacher" && method === "POST") {
    if (!signedIn) return error(401, "Inicia sesión para continuar.");
    if (signedIn.role === "admin") return json({ role: "admin" });
    const email = String(signedIn.email || "").trim().toLowerCase();
    if (!adminEmailAllowed(email)) return error(403, "Este correo no está autorizado para activar la cuenta docente.");
    const body = await request.json();
    const setupToken = String(body.admin_setup_token || "");
    if (!adminSetupTokenMatches(setupToken)) return error(403, "El código docente no es válido.");
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [bootstrapRows] = await connection.query<any[]>("SELECT used FROM admin_bootstrap WHERE id=1 FOR UPDATE");
      const [admins] = await connection.query<any[]>("SELECT id FROM users WHERE role='admin' LIMIT 1 FOR UPDATE");
      if (!bootstrapRows[0] || Boolean(bootstrapRows[0].used) || admins[0]) { await connection.rollback(); return error(403, "La activación docente inicial ya fue utilizada."); }
      await connection.execute("UPDATE users SET role='admin' WHERE id=? AND email=?", [userId, email]);
      await connection.execute("UPDATE admin_bootstrap SET used=TRUE,used_at=NOW() WHERE id=1 AND used=FALSE");
      await connection.commit();
      return json({ role: "admin" });
    } catch (cause) {
      await connection.rollback();
      throw cause;
    } finally { connection.release(); }
  }

  if (route.startsWith("admin/") && signedIn?.role !== "admin") return error(403, "Acceso reservado a docentes.");
  if (process.env.NODE_ENV === "production" && ["user/simulate-day", "hearts/dev-fill"].includes(route)) return error(404, "Not found");

  if (route === "admin/overview" && method === "GET") {
    const [students, classes, unitRows] = await Promise.all([
      rows("SELECT u.id,u.username,u.display_name,u.email,u.first_name,u.last_name,u.student_number,u.role,u.is_demo,u.streak,u.longest_streak,u.total_xp,u.hearts,u.max_hearts,u.gems,u.daily_xp_goal,u.last_active_date,u.class_group_id,c.course_name,c.section_name FROM users u LEFT JOIN class_groups c ON c.id=u.class_group_id WHERE u.role='student' AND u.is_demo=FALSE ORDER BY u.last_name,u.first_name"),
      rows("SELECT id,course_name,section_name FROM class_groups ORDER BY course_name,section_name"),
      rows("SELECT u.id,u.title,u.order_index,(SELECT COUNT(*) FROM skills s WHERE s.unit_id=u.id) AS skills_count FROM units u ORDER BY u.order_index"),
    ]);
    const units = [];
    for (const unit of unitRows) {
      const skills = await rows("SELECT id,title,icon_name,order_index,description FROM skills WHERE unit_id=? ORDER BY order_index", [unit.id]);
      const shapedSkills = [];
      for (const skill of skills) {
        const lessons = await rows("SELECT id,title,order_index,xp_reward,(SELECT COUNT(*) FROM exercises e WHERE e.lesson_id=l.id) AS exercises_count FROM lessons l WHERE skill_id=? ORDER BY order_index", [skill.id]);
        shapedSkills.push({ ...skill, lessons });
      }
      units.push({ ...unit, skills: shapedSkills });
    }
    const lessonCount = await one("SELECT COUNT(*) AS n FROM lessons");
    const adminStudents = await Promise.all(students.map(async (student) => ({ ...await userOut(student), email: student.email, first_name: student.first_name || "", last_name: student.last_name || "", student_number: student.student_number || "", class_group_id: student.class_group_id ? Number(student.class_group_id) : null, course_name: student.course_name, section_name: student.section_name, role: "student", is_demo: false })));
    return json({ students: adminStudents, classes, units, totals: { students: students.length, classes: classes.length, units: unitRows.length, lessons: Number(lessonCount?.n || 0) } });
  }

  if (route === "admin/classes" && method === "POST") {
    const body = await request.json();
    const courseName = String(body.course_name || "").trim();
    const sectionName = String(body.section_name || "").trim();
    if (!courseName || !sectionName) return error(400, "Indica el curso y la sección.");
    if (await one("SELECT id FROM class_groups WHERE course_name=? AND section_name=?", [courseName, sectionName])) return error(409, "Ese curso y sección ya existen.");
    const [created] = await pool.execute<any>("INSERT INTO class_groups (course_name,section_name) VALUES (?,?)", [courseName, sectionName]);
    return json({ id: Number(created.insertId), course_name: courseName, section_name: sectionName }, 201);
  }

  if (route === "admin/students" && method === "GET") {
    return json(await rows("SELECT u.id,u.display_name,u.email,u.student_number,u.class_group_id,c.course_name,c.section_name FROM users u LEFT JOIN class_groups c ON c.id=u.class_group_id WHERE u.role='student' AND u.is_demo=FALSE ORDER BY u.last_name,u.first_name"));
  }
  const studentMatch = route.match(/^admin\/students\/(\d+)$/);
  if (studentMatch && method === "PATCH") {
    const body = await request.json();
    const classId = body.class_group_id ? Number(body.class_group_id) : null;
    if (classId && !await one("SELECT id FROM class_groups WHERE id=?", [classId])) return error(400, "La sección seleccionada no existe.");
    const studentId = Number(studentMatch[1]);
    await execute("UPDATE users SET class_group_id=?,student_number=? WHERE id=? AND role='student' AND is_demo=FALSE", [classId, String(body.student_number || "").trim() || null, studentId]);
    return json({ ok: true });
  }

  if (route === "admin/units" && method === "POST") {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) return error(400, "Escribe el nombre de la unidad.");
    const order = await one("SELECT COALESCE(MAX(order_index),-1)+1 AS n FROM units");
    const [created] = await pool.execute<any>("INSERT INTO units (title,description,order_index,color_theme) VALUES (?,?,?,?)", [title, String(body.description || ""), Number(order?.n || 0), String(body.color_theme || "green")]);
    return json({ id: Number(created.insertId) }, 201);
  }
  if (route === "admin/skills" && method === "POST") {
    const body = await request.json();
    const unitId = Number(body.unit_id);
    const title = String(body.title || "").trim();
    if (!unitId || !title || !await one("SELECT id FROM units WHERE id=?", [unitId])) return error(400, "Selecciona una unidad y escribe el nombre de la habilidad.");
    const order = await one("SELECT COALESCE(MAX(order_index),-1)+1 AS n FROM skills WHERE unit_id=?", [unitId]);
    const [created] = await pool.execute<any>("INSERT INTO skills (unit_id,title,icon_name,order_index,description) VALUES (?,?,?,?,?)", [unitId, title, String(body.icon_name || "book"), Number(order?.n || 0), String(body.description || "")]);
    return json({ id: Number(created.insertId) }, 201);
  }
  if (route === "admin/lessons" && method === "POST") {
    const body = await request.json();
    const skillId = Number(body.skill_id);
    const title = String(body.title || "").trim();
    if (!skillId || !title || !await one("SELECT id FROM skills WHERE id=?", [skillId])) return error(400, "Selecciona una habilidad y escribe el título de la lección.");
    const order = await one("SELECT COALESCE(MAX(order_index),-1)+1 AS n FROM lessons WHERE skill_id=?", [skillId]);
    const [created] = await pool.execute<any>("INSERT INTO lessons (skill_id,title,order_index,xp_reward) VALUES (?,?,?,?)", [skillId, title, Number(order?.n || 0), Math.max(1, Math.min(500, Number(body.xp_reward || 10)))]);
    return json({ id: Number(created.insertId) }, 201);
  }
  if (route === "admin/exercises" && method === "POST") {
    const body = await request.json();
    const lessonId = Number(body.lesson_id);
    const title = String(body.prompt || "").trim();
    const type = String(body.type || "");
    const allowedTypes = ["MULTIPLE_CHOICE", "TRANSLATE", "MATCH_PAIRS", "FILL_BLANK", "TYPE_ANSWER"];
    if (!lessonId || !title || !String(body.correct_answer || "").trim() || !allowedTypes.includes(type) || !await one("SELECT id FROM lessons WHERE id=?", [lessonId])) return error(400, "Completa la pregunta, respuesta y tipo de ejercicio.");
    const order = await one("SELECT COALESCE(MAX(order_index),-1)+1 AS n FROM exercises WHERE lesson_id=?", [lessonId]);
    const payload = body.payload && typeof body.payload === "object" ? JSON.stringify(body.payload) : "{}";
    const [created] = await pool.execute<any>("INSERT INTO exercises (lesson_id,type,prompt,payload,correct_answer,order_index) VALUES (?,?,?,?,?,?)", [lessonId, type, title, payload, String(body.correct_answer).trim(), Number(order?.n || 0)]);
    return json({ id: Number(created.insertId) }, 201);
  }
  const contentMatch = route.match(/^admin\/(units|skills|lessons|exercises)\/(\d+)$/);
  if (contentMatch && method === "PATCH") {
    const [, kind, rawId] = contentMatch;
    const id = Number(rawId);
    const body = await request.json();
    const updates: Record<string, unknown> = {};
    if (kind === "units") {
      if (typeof body.title === "string") updates.title = body.title.trim();
      if (typeof body.description === "string") updates.description = body.description.trim();
    } else if (kind === "skills") {
      if (typeof body.title === "string") updates.title = body.title.trim();
      if (typeof body.description === "string") updates.description = body.description.trim();
      if (typeof body.icon_name === "string") updates.icon_name = body.icon_name.trim();
    } else if (kind === "lessons") {
      if (typeof body.title === "string") updates.title = body.title.trim();
      if (body.xp_reward !== undefined) updates.xp_reward = Math.max(1, Math.min(500, Number(body.xp_reward)));
    } else {
      if (typeof body.type === "string" && ["MULTIPLE_CHOICE", "TRANSLATE", "MATCH_PAIRS", "FILL_BLANK", "TYPE_ANSWER"].includes(body.type)) updates.type = body.type;
      if (typeof body.prompt === "string") updates.prompt = body.prompt.trim();
      if (typeof body.correct_answer === "string") updates.correct_answer = body.correct_answer.trim();
      if (body.payload && typeof body.payload === "object") updates.payload = JSON.stringify(body.payload);
    }
    const fields = Object.keys(updates);
    if (!fields.length || fields.some((field) => updates[field] === "")) return error(400, "No hay cambios válidos para guardar.");
    const table = ({ units: "units", skills: "skills", lessons: "lessons", exercises: "exercises" } as const)[kind as "units" | "skills" | "lessons" | "exercises"];
    await execute(`UPDATE ${table} SET ${fields.map((field) => `\`${field}\`=?`).join(",")} WHERE id=?`, [...fields.map((field) => updates[field]), id]);
    return json({ ok: true });
  }

  if (method === "GET" && !route) return json({ status: "ok", service: "duolingo-clone-api" });

  if (route === "user/me" && method === "GET") {
    user = await getUser(userId);
    return user ? json(await userOut(user)) : error(404, "User not found");
  }

  if (route === "user/simulate-day" && method === "POST") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    const date = user.last_active_date ? new Date(String(user.last_active_date).slice(0, 10) + "T00:00:00Z") : new Date();
    date.setUTCDate(date.getUTCDate() - 1);
    await execute("UPDATE users SET last_active_date = ?, hearts = max_hearts, last_heart_lost_at = NULL WHERE id = ?", [date.toISOString().slice(0, 10), userId]);
    user = await getUser(userId);
    return json(await userOut(user!));
  }

  if (route === "user/weekly-activity" && method === "GET") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    const activeRows = await rows("SELECT activity_date FROM daily_activity WHERE user_id = ? AND activity_date >= DATE_SUB(CURDATE(), INTERVAL (DAYOFWEEK(CURDATE()) - 1) DAY)", [userId]);
    const active = new Set(activeRows.map((row) => String(row.activity_date).slice(0, 10)));
    const today = new Date(`${await databaseToday()}T00:00:00Z`);
    const sunday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - today.getUTCDay()));
    const labels = ["D", "L", "M", "X", "J", "V", "S"];
    return json(labels.map((day_label, i) => {
      const date = new Date(sunday); date.setUTCDate(sunday.getUTCDate() + i);
      const dateString = date.toISOString().slice(0, 10);
      return { day_label, date: dateString, active: active.has(dateString), is_today: dateString === todayIso() };
    }));
  }

  if (route === "monthly-challenge" && method === "GET") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    const activity = await one("SELECT COUNT(*) AS active_days FROM daily_activity WHERE user_id = ? AND activity_date >= DATE_FORMAT(CURDATE(), '%Y-%m-01') AND activity_date <= CURDATE() AND xp_earned > 0", [userId]);
    const goal = 10;
    const activeDays = Number(activity?.active_days ?? 0);
    return json({ active_days: activeDays, goal, completed: activeDays >= goal });
  }

  if (route === "path" && method === "GET") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    // Repair accounts created before initial skill progress was added. This is
    // deliberately limited to users with no progress, so existing progress is
    // never reset or unlocked unexpectedly.
    const progressCount = await one("SELECT COUNT(*) AS n FROM user_skill_progress WHERE user_id=?", [userId]);
    if (Number(progressCount?.n ?? 0) === 0) {
      const firstSkill = await one("SELECT s.id FROM skills s JOIN units u ON u.id=s.unit_id ORDER BY u.order_index, s.order_index, s.id LIMIT 1");
      if (firstSkill) await execute("INSERT IGNORE INTO user_skill_progress (user_id, skill_id, status) VALUES (?, ?, 'available')", [userId, Number(firstSkill.id)]);
    }
    const units = await rows("SELECT * FROM units ORDER BY order_index");
    const out = [];
    for (const unit of units) {
      const skills = await rows("SELECT s.*, COALESCE(p.status, 'locked') AS status, COALESCE(p.crowns, 0) AS crowns, COALESCE(p.lessons_completed, 0) AS lessons_completed, (SELECT COUNT(*) FROM lessons l WHERE l.skill_id=s.id) AS total_lessons, (SELECT xp_reward FROM lessons l WHERE l.skill_id=s.id ORDER BY order_index LIMIT 1) AS xp_reward FROM skills s LEFT JOIN user_skill_progress p ON p.skill_id=s.id AND p.user_id=? WHERE s.unit_id=? ORDER BY s.order_index", [userId, unit.id]);
      const count = await one("SELECT COUNT(*) AS n FROM skills WHERE unit_id = ?", [unit.id]);
      let checkpoint = null;
      if (Number(count?.n) >= 2) {
        const gateIndex = Math.ceil(Number(count?.n) / 2);
        const prior = await one("SELECT p.status FROM skills s LEFT JOIN user_skill_progress p ON p.skill_id=s.id AND p.user_id=? WHERE s.unit_id=? AND s.order_index=?", [userId, unit.id, gateIndex - 1]);
        const cp = await one("SELECT opened FROM user_unit_checkpoints WHERE user_id=? AND unit_id=?", [userId, unit.id]);
        checkpoint = { opened: Boolean(cp?.opened), available: !cp?.opened && prior?.status === "completed" };
      }
      out.push({
        id: Number(unit.id), title: unit.title, description: unit.description, order_index: Number(unit.order_index), color_theme: unit.color_theme,
        skills: skills.map((s) => ({ id: Number(s.id), title: s.title, icon_name: s.icon_name, order_index: Number(s.order_index), status: s.status, crowns: Number(s.crowns), total_lessons: Number(s.total_lessons), lessons_completed: Number(s.lessons_completed), xp_reward: Number(s.xp_reward || 10) })),
        checkpoint,
      });
    }
    return json({ units: out });
  }

  const checkpointMatch = route.match(/^checkpoint\/(\d+)\/open$/);
  if (checkpointMatch && method === "POST") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    const unitId = Number(checkpointMatch[1]);
    const count = await one("SELECT COUNT(*) AS n FROM skills WHERE unit_id=?", [unitId]);
    if (Number(count?.n) < 2) return error(400, "Checkpoint isn't available yet");
    const gateIndex = Math.ceil(Number(count?.n) / 2);
    const prior = await one("SELECT s.id, p.status FROM skills s LEFT JOIN user_skill_progress p ON p.skill_id=s.id AND p.user_id=? WHERE s.unit_id=? AND s.order_index=?", [userId, unitId, gateIndex - 1]);
    const cp = await one("SELECT opened FROM user_unit_checkpoints WHERE user_id=? AND unit_id=?", [userId, unitId]);
    if (cp?.opened || prior?.status !== "completed") return error(400, "Checkpoint isn't available yet");
    const gems = 500 + Math.floor(Math.random() * 501);
    await execute("INSERT INTO user_unit_checkpoints (user_id, unit_id, opened, opened_at) VALUES (?, ?, TRUE, NOW()) ON DUPLICATE KEY UPDATE opened=TRUE, opened_at=NOW()", [userId, unitId]);
    const gatedSkill = await one("SELECT id, title FROM skills WHERE unit_id=? AND order_index=?", [unitId, gateIndex]);
    let nextSkill = null;
    if (gatedSkill) {
      const current = await progressFor(userId, Number(gatedSkill.id));
      if (current?.status === "locked") {
        await execute("UPDATE user_skill_progress SET status='available' WHERE user_id=? AND skill_id=?", [userId, gatedSkill.id]);
        nextSkill = gatedSkill.title;
      }
    }
    await execute("UPDATE users SET gems=gems+? WHERE id=?", [gems, userId]);
    const updated = await getUser(userId);
    return json({ gems_earned: gems, total_gems: Number(updated?.gems), next_skill_unlocked: nextSkill });
  }

  const lessonMatch = route.match(/^lesson\/(\d+)$/);
  if (lessonMatch && method === "GET") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    const skillId = Number(lessonMatch[1]);
    const progress = await progressFor(userId, skillId);
    if (progress?.status === "locked") return error(403, { code: "skill_locked", message: "Skill is locked" });
    if (Number(user.hearts) <= 0) return error(403, { code: "no_hearts", message: "No hearts remaining" });
    const lesson = await one("SELECT l.*, s.title AS skill_title FROM lessons l JOIN skills s ON s.id=l.skill_id WHERE l.skill_id=? ORDER BY l.order_index LIMIT 1 OFFSET ?", [skillId, Number(progress?.lessons_completed || 0)]);
    if (!lesson) return error(404, "No lessons found for this skill");
    const exercises = await rows("SELECT id, type, prompt, payload, order_index FROM exercises WHERE lesson_id=? ORDER BY order_index", [lesson.id]);
    return json({ lesson_id: Number(lesson.id), skill_id: skillId, skill_title: lesson.skill_title, xp_reward: Number(lesson.xp_reward), exercises: exercises.map((e) => ({ ...e, id: Number(e.id), order_index: Number(e.order_index), payload: parsePayload(e.payload) })) });
  }

  if (route === "lesson/check-answer" && method === "POST") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    const body = await request.json();
    const exercise = await one("SELECT correct_answer FROM exercises WHERE id=?", [Number(body.exercise_id)]);
    if (!exercise) return error(404, "Exercise not found");
    const correct = normalizedAnswer(body.answer) === normalizedAnswer(exercise.correct_answer);
    if (!correct) {
      await execute("UPDATE users SET hearts=GREATEST(hearts-1,0), last_heart_lost_at=COALESCE(last_heart_lost_at, NOW()) WHERE id=? AND hearts>0", [userId]);
      user = await getUser(userId);
    }
    if (!user) return error(404, "User not found");
    return json({ correct, correct_answer: exercise.correct_answer, hearts_remaining: Number(user.hearts) });
  }

  if (route === "lesson/complete" && method === "POST") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    const body = await request.json();
    const lesson = await one("SELECT * FROM lessons WHERE id=?", [Number(body.lesson_id)]);
    if (!lesson) return error(404, "Lesson not found");
    const practice = Boolean(body.practice);
    const accuracy = Math.round(100 * Number(body.correct_count || 0) / Math.max(Number(body.total_exercises || 0), 1));
    const xpEarned = practice ? Math.max(1, Math.floor(Number(lesson.xp_reward) / 2)) : Number(lesson.xp_reward) + (accuracy === 100 ? 5 : 0);
    const connection = await pool.getConnection();
    let progress: DbRow | null = null;
    let nextUnlocked: string | null = null;
    let activityXp = 0;
    let currentUser: DbRow | null = null;
    try {
      await connection.beginTransaction();
      const [lockedUsers] = await connection.query<any[]>("SELECT * FROM users WHERE id=? FOR UPDATE", [userId]);
      currentUser = lockedUsers[0] ?? null;
      if (!currentUser) { await connection.rollback(); return error(404, "User not found"); }
      const [todayRows] = await connection.query<any[]>("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS today");
      const dbToday = String(todayRows[0]?.today || todayIso()).slice(0, 10);
      await connection.execute("INSERT INTO user_lesson_completions (user_id, lesson_id, xp_earned, accuracy) VALUES (?, ?, ?, ?)", [userId, lesson.id, xpEarned, accuracy]);
      const lastActive = currentUser.last_active_date ? String(currentUser.last_active_date).slice(0, 10) : null;
      let streak = Number(currentUser.streak);
      let longest = Number(currentUser.longest_streak);
      if (lastActive !== dbToday) {
        streak = lastActive && daysBetween(lastActive, dbToday) === 1 ? streak + 1 : 1;
        longest = Math.max(longest, streak);
      }
      await connection.execute("UPDATE users SET total_xp=total_xp+?, hearts=?, streak=?, longest_streak=?, last_active_date=CURDATE() WHERE id=?", [xpEarned, Math.max(0, Number(body.hearts_remaining ?? currentUser.hearts)), streak, longest, userId]);
      await connection.execute("INSERT INTO daily_activity (user_id, activity_date, xp_earned) VALUES (?, CURDATE(), ?) ON DUPLICATE KEY UPDATE xp_earned=xp_earned+VALUES(xp_earned)", [userId, xpEarned]);
      const [pRows] = await connection.query<any[]>("SELECT * FROM user_skill_progress WHERE user_id=? AND skill_id=? FOR UPDATE", [userId, lesson.skill_id]);
      progress = pRows[0] ?? null;
      if (!progress) {
        await connection.execute("INSERT INTO user_skill_progress (user_id, skill_id, status) VALUES (?, ?, 'locked')", [userId, lesson.skill_id]);
        progress = { status: "locked", crowns: 0, lessons_completed: 0 } as DbRow;
      }
      if (!practice) {
        let completed = Number(progress.lessons_completed) + 1;
        let status = String(progress.status);
        let crowns = Number(progress.crowns);
        const [lessonCount] = await connection.query<any[]>("SELECT COUNT(*) AS n FROM lessons WHERE skill_id=?", [lesson.skill_id]);
        if (completed >= Number(lessonCount[0].n)) {
          status = "completed";
          if (crowns < 5) { crowns += 1; completed = 0; }
        }
        await connection.execute("UPDATE user_skill_progress SET lessons_completed=?, status=?, crowns=? WHERE user_id=? AND skill_id=?", [completed, status, crowns, userId, lesson.skill_id]);
        progress = { ...progress, lessons_completed: completed, status, crowns } as DbRow;
        if (status === "completed") {
          const [skillRows] = await connection.query<any[]>("SELECT s.*, u.order_index AS unit_order FROM skills s JOIN units u ON u.id=s.unit_id WHERE s.id=?", [lesson.skill_id]);
          const skill = skillRows[0];
          const [skillCount] = await connection.query<any[]>("SELECT COUNT(*) AS n FROM skills WHERE unit_id=?", [skill.unit_id]);
          const gate = Number(skillCount[0].n) >= 2 ? Math.ceil(Number(skillCount[0].n) / 2) : null;
          if (gate === null || Number(skill.order_index) !== gate - 1) {
            let [nextRows] = await connection.query<any[]>("SELECT * FROM skills WHERE unit_id=? AND order_index=?", [skill.unit_id, Number(skill.order_index) + 1]);
            let next = nextRows[0];
            if (!next) {
              [nextRows] = await connection.query<any[]>("SELECT s.* FROM skills s JOIN units u ON u.id=s.unit_id WHERE u.order_index=? ORDER BY s.order_index LIMIT 1", [Number(skill.unit_order) + 1]);
              next = nextRows[0];
            }
            if (next) {
              await connection.execute("INSERT IGNORE INTO user_skill_progress (user_id, skill_id, status) VALUES (?, ?, 'locked')", [userId, next.id]);
              const [nextProgress] = await connection.query<any[]>("SELECT status FROM user_skill_progress WHERE user_id=? AND skill_id=? FOR UPDATE", [userId, next.id]);
              if (nextProgress[0]?.status === "locked") {
                await connection.execute("UPDATE user_skill_progress SET status='available' WHERE user_id=? AND skill_id=?", [userId, next.id]);
                nextUnlocked = next.title;
              }
            }
          }
        }
      }
      const [daily] = await connection.query<any[]>("SELECT xp_earned FROM daily_activity WHERE user_id=? AND activity_date=CURDATE()", [userId]);
      activityXp = Number(daily[0]?.xp_earned || 0);
      const [updatedRows] = await connection.query<any[]>("SELECT * FROM users WHERE id=?", [userId]);
      currentUser = updatedRows[0];
      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally { connection.release(); }
    await evaluateAchievements(currentUser!);
    return json({ xp_earned: xpEarned, total_xp: Number(currentUser!.total_xp), streak: Number(currentUser!.streak), crowns: Number(progress?.crowns || 0), skill_status: progress?.status || "locked", next_skill_unlocked: nextUnlocked, daily_goal_met: activityXp >= Number(currentUser!.daily_xp_goal) });
  }

  if (route === "hearts" && method === "GET") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    let next = null;
    if (Number(user.hearts) < Number(user.max_hearts) && user.last_heart_lost_at) {
      const elapsed = await heartElapsedSeconds(userId);
      next = REGEN_SECONDS - (elapsed % REGEN_SECONDS);
    }
    return json({ hearts: Number(user.hearts), max_hearts: Number(user.max_hearts), gems: Number(user.gems), next_heart_in_seconds: next });
  }

  if ((route === "hearts/refill" || route === "hearts/dev-fill") && method === "POST") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    if (route === "hearts/refill") {
      if (Number(user.gems) < 350 || Number(user.hearts) >= Number(user.max_hearts)) return error(400, "Not enough gems or hearts already full");
      await execute("UPDATE users SET gems=gems-350, hearts=max_hearts, last_heart_lost_at=NULL WHERE id=?", [userId]);
    } else {
      await execute("UPDATE users SET hearts=max_hearts, last_heart_lost_at=NULL, gems=gems+1000 WHERE id=?", [userId]);
    }
    user = await getUser(userId);
    return json({ hearts: Number(user!.hearts), max_hearts: Number(user!.max_hearts), gems: Number(user!.gems), next_heart_in_seconds: null });
  }

  if (route === "leaderboard" && method === "GET") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    const scope = url.searchParams.get("scope") === "class" ? "class" : "global";
    const scopeFilter = scope === "class" && user.class_group_id ? " AND u.class_group_id = ? AND u.is_demo=FALSE" : "";
    const leaderboard = await rows(`SELECT u.username, u.display_name, u.avatar_emoji, u.id, u.is_demo, COALESCE(w.weekly_xp,0) AS weekly_xp FROM users u LEFT JOIN (SELECT user_id, SUM(xp_earned) AS weekly_xp FROM daily_activity WHERE activity_date >= DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) GROUP BY user_id) w ON w.user_id=u.id WHERE 1=1${scopeFilter} ORDER BY weekly_xp DESC LIMIT 100`, scopeFilter ? [Number(user.class_group_id)] : []);
    return json(leaderboard.map((item, index) => ({ rank: index + 1, username: item.username, display_name: item.display_name, avatar_emoji: item.avatar_emoji, weekly_xp: Number(item.weekly_xp), is_current_user: Number(item.id) === userId, is_demo: Boolean(item.is_demo) })));
  }

  if (route === "profile" && method === "GET") {
    user = await getUser(userId);
    if (!user) return error(404, "User not found");
    await evaluateAchievements(user);
    const [skills, lessons, achievementRows] = await Promise.all([
      one("SELECT COUNT(*) AS n FROM user_skill_progress WHERE user_id=? AND status='completed'", [userId]),
      one("SELECT COUNT(*) AS n FROM user_lesson_completions WHERE user_id=?", [userId]),
      rows("SELECT a.*, ua.earned_at FROM achievements a LEFT JOIN user_achievements ua ON ua.achievement_id=a.id AND ua.user_id=?", [userId]),
    ]);
    return json({ user: await userOut(user), skills_completed: Number(skills?.n || 0), lessons_completed: Number(lessons?.n || 0), achievements: achievementRows.map((a) => ({ code: a.code, title: a.title, description: a.description, icon_name: a.icon_name, earned: Boolean(a.earned_at), earned_at: a.earned_at || null })) });
  }

  return error(404, "Not found");
}

export async function GET(request: NextRequest) {
  try { return await handle(request); } catch (cause) { console.error("Lingo API GET failed", cause); return error(500, "API request failed"); }
}
export async function POST(request: NextRequest) {
  try { return await handle(request); } catch (cause) { console.error("Lingo API POST failed", cause); return error(500, "API request failed"); }
}

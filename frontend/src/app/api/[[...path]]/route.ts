import { NextRequest, NextResponse } from "next/server";
import { execute, ensureDatabase, one, pool, rows } from "@/lib/server/db";
import type { DbRow } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REGEN_SECONDS = 30 * 60;
const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
const error = (status: number, detail: unknown) => json({ detail }, status);
const todayIso = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

function parsePayload(value: unknown): Record<string, unknown> {
  if (typeof value === "string") {
    try { return JSON.parse(value) as Record<string, unknown>; } catch { return {}; }
  }
  return (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
}

async function getUser(userId: number, lock = false): Promise<DbRow | null> {
  const user = await one(`SELECT * FROM users WHERE id = ?${lock ? " FOR UPDATE" : ""}`, [userId]);
  if (!user) return null;
  const today = todayIso();
  if (user.last_active_date && daysBetween(String(user.last_active_date).slice(0, 10), today) > 1 && Number(user.streak) !== 0) {
    await execute("UPDATE users SET streak = 0 WHERE id = ?", [userId]);
    user.streak = 0;
  }
  if (Number(user.hearts) < Number(user.max_hearts) && user.last_heart_lost_at) {
    const lostAt = new Date(String(user.last_heart_lost_at).replace(" ", "T") + "Z");
    const elapsed = Math.max(0, Math.floor((Date.now() - lostAt.getTime()) / 1000));
    const gained = Math.floor(elapsed / REGEN_SECONDS);
    if (gained > 0) {
      const hearts = Math.min(Number(user.max_hearts), Number(user.hearts) + gained);
      await execute("UPDATE users SET hearts = ?, last_heart_lost_at = ? WHERE id = ?", [hearts, hearts < Number(user.max_hearts) ? new Date().toISOString().slice(0, 19).replace("T", " ") : null, userId]);
      user.hearts = hearts;
      user.last_heart_lost_at = hearts < Number(user.max_hearts) ? new Date().toISOString().slice(0, 19).replace("T", " ") : null;
    }
  }
  return user;
}

async function userOut(user: DbRow) {
  const activity = await one("SELECT xp_earned FROM daily_activity WHERE user_id = ? AND activity_date = CURDATE()", [user.id]);
  return {
    id: Number(user.id), username: user.username, display_name: user.display_name, avatar_emoji: user.avatar_emoji,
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
  const userId = Math.max(1, Number(request.headers.get("x-user-id") || 1));
  let user: DbRow | null;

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
    const today = new Date();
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
    if (!correct && Number(user.hearts) > 0) {
      await execute("UPDATE users SET hearts=hearts-1, last_heart_lost_at=COALESCE(last_heart_lost_at, NOW()) WHERE id=?", [userId]);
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
      await connection.execute("INSERT INTO user_lesson_completions (user_id, lesson_id, xp_earned, accuracy) VALUES (?, ?, ?, ?)", [userId, lesson.id, xpEarned, accuracy]);
      const lastActive = currentUser.last_active_date ? String(currentUser.last_active_date).slice(0, 10) : null;
      let streak = Number(currentUser.streak);
      let longest = Number(currentUser.longest_streak);
      if (lastActive !== todayIso()) {
        streak = lastActive && daysBetween(lastActive, todayIso()) === 1 ? streak + 1 : 1;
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
      const elapsed = Math.max(0, Math.floor((Date.now() - new Date(String(user.last_heart_lost_at).replace(" ", "T") + "Z").getTime()) / 1000));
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
    const leaderboard = await rows("SELECT u.username, u.display_name, u.avatar_emoji, u.id, COALESCE(w.weekly_xp,0) AS weekly_xp FROM users u LEFT JOIN (SELECT user_id, SUM(xp_earned) AS weekly_xp FROM daily_activity WHERE activity_date >= DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) GROUP BY user_id) w ON w.user_id=u.id ORDER BY weekly_xp DESC LIMIT 20");
    return json(leaderboard.map((item, index) => ({ rank: index + 1, username: item.username, display_name: item.display_name, avatar_emoji: item.avatar_emoji, weekly_xp: Number(item.weekly_xp), is_current_user: Number(item.id) === userId })));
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

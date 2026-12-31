import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";
import seedData from "@/lib/lingo-seed.json";
import { assertSafeDatabaseTarget } from "@/lib/server/database-safety";

export type DbRow = RowDataPacket & Record<string, any>;

const globalDb = globalThis as typeof globalThis & { lingoPool?: Pool; lingoReady?: Promise<void> };

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.MYSQL_HOST || "localhost",
    port: Number(process.env.MYSQL_PORT || 3306),
    database: process.env.MYSQL_DATABASE,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    connectionLimit: 5,
    waitForConnections: true,
    queueLimit: 0,
    dateStrings: true,
    timezone: "Z",
  });
}

export const pool = globalDb.lingoPool ?? (globalDb.lingoPool = createPool());

export async function rows<T extends DbRow = DbRow>(sql: string, values: unknown[] = []): Promise<T[]> {
  const [result] = await pool.query<T[]>(sql, values as any[]);
  return result;
}

export async function one<T extends DbRow = DbRow>(sql: string, values: unknown[] = []): Promise<T | null> {
  return (await rows<T>(sql, values))[0] ?? null;
}

export async function execute(sql: string, values: unknown[] = []) {
  const [result] = await pool.execute(sql, values as any[]);
  return result;
}

async function initialize(): Promise<void> {
  assertSafeDatabaseTarget({
    runtime: process.env.NODE_ENV,
    mode: process.env.LINGO_DB_MODE,
    host: process.env.MYSQL_HOST,
    database: process.env.MYSQL_DATABASE,
    expectedTestHost: process.env.LINGO_TEST_DB_HOST,
    expectedTestDatabase: process.env.LINGO_TEST_DB_NAME,
    productionHost: process.env.LINGO_PRODUCTION_DB_HOST,
    productionDatabase: process.env.LINGO_PRODUCTION_DB_NAME,
  });
  const required = ["MYSQL_DATABASE", "MYSQL_USER", "MYSQL_PASSWORD"];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing MySQL configuration: ${missing.join(", ")}`);
  const ddl = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, username VARCHAR(80) NOT NULL UNIQUE,
      display_name VARCHAR(120) NOT NULL, avatar_emoji VARCHAR(16) NOT NULL DEFAULT '🦉',
      email VARCHAR(190) NULL, password_hash VARCHAR(255) NULL, role VARCHAR(16) NOT NULL DEFAULT 'student',
      first_name VARCHAR(100) NULL, last_name VARCHAR(100) NULL, student_number VARCHAR(64) NULL,
      class_group_id INT NULL, is_demo BOOLEAN NOT NULL DEFAULT TRUE,
      streak INT NOT NULL DEFAULT 0, longest_streak INT NOT NULL DEFAULT 0, total_xp INT NOT NULL DEFAULT 0,
      hearts INT NOT NULL DEFAULT 5, max_hearts INT NOT NULL DEFAULT 5, gems INT NOT NULL DEFAULT 500,
      daily_xp_goal INT NOT NULL DEFAULT 50, last_active_date DATE NULL, last_heart_lost_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS units (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, title VARCHAR(160) NOT NULL, description TEXT NOT NULL,
      order_index INT NOT NULL, color_theme VARCHAR(48) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS skills (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, unit_id INT NOT NULL, title VARCHAR(160) NOT NULL,
      icon_name VARCHAR(64) NOT NULL, order_index INT NOT NULL, description TEXT NOT NULL,
      CONSTRAINT fk_skills_unit FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE CASCADE,
      UNIQUE KEY uq_skill_order (unit_id, order_index)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS lessons (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, skill_id INT NOT NULL, title VARCHAR(160) NOT NULL,
      order_index INT NOT NULL, xp_reward INT NOT NULL DEFAULT 10,
      CONSTRAINT fk_lessons_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
      UNIQUE KEY uq_lesson_order (skill_id, order_index)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS exercises (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, lesson_id INT NOT NULL, type VARCHAR(32) NOT NULL,
      prompt TEXT NOT NULL, payload JSON NOT NULL, correct_answer TEXT NOT NULL, order_index INT NOT NULL,
      CONSTRAINT fk_exercises_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
      UNIQUE KEY uq_exercise_order (lesson_id, order_index)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS user_skill_progress (
      user_id INT NOT NULL, skill_id INT NOT NULL, status VARCHAR(16) NOT NULL DEFAULT 'locked',
      crowns INT NOT NULL DEFAULT 0, lessons_completed INT NOT NULL DEFAULT 0, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, skill_id), CONSTRAINT fk_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_progress_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS user_unit_checkpoints (
      user_id INT NOT NULL, unit_id INT NOT NULL, opened BOOLEAN NOT NULL DEFAULT FALSE, opened_at DATETIME NULL,
      PRIMARY KEY (user_id, unit_id), CONSTRAINT fk_checkpoint_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_checkpoint_unit FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS user_lesson_completions (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, lesson_id INT NOT NULL,
      xp_earned INT NOT NULL, accuracy INT NOT NULL DEFAULT 100, completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_completion_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_completion_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
      KEY ix_completion_user (user_id), KEY ix_completion_date (completed_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS daily_activity (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, activity_date DATE NOT NULL,
      xp_earned INT NOT NULL DEFAULT 0, CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE KEY uq_user_day (user_id, activity_date), KEY ix_activity_date (activity_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS achievements (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, code VARCHAR(80) NOT NULL UNIQUE, title VARCHAR(120) NOT NULL,
      description TEXT NOT NULL, icon_name VARCHAR(64) NOT NULL, requirement_type VARCHAR(32) NOT NULL,
      requirement_value INT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS user_achievements (
      user_id INT NOT NULL, achievement_id INT NOT NULL, earned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, achievement_id), CONSTRAINT fk_user_achievement_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_user_achievement_achievement FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS class_groups (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, course_name VARCHAR(120) NOT NULL,
      section_name VARCHAR(80) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_class_group (course_name, section_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS auth_sessions (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL,
      token_hash CHAR(64) NOT NULL UNIQUE, expires_at DATETIME NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      KEY ix_session_expiry (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS admin_bootstrap (
      id TINYINT NOT NULL PRIMARY KEY, used BOOLEAN NOT NULL DEFAULT FALSE,
      used_at DATETIME NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS auth_login_attempts (
      attempt_key CHAR(64) NOT NULL PRIMARY KEY, failed_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
      window_started_at DATETIME NOT NULL, locked_until DATETIME NULL,
      KEY ix_login_attempt_window (window_started_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ];
  for (const statement of ddl) await pool.query(statement);
  await execute("INSERT IGNORE INTO admin_bootstrap (id,used) VALUES (1,FALSE)");
  // Idempotent upgrades for the existing cPanel database. Existing demo rows
  // stay marked as demo; new registrations set is_demo=FALSE.
  const userColumns = await rows("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users'");
  const existingColumns = new Set(userColumns.map((row) => String(row.COLUMN_NAME)));
  const migrations: Array<[string, string]> = [
    ["email", "ALTER TABLE users ADD COLUMN email VARCHAR(190) NULL"],
    ["password_hash", "ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL"],
    ["role", "ALTER TABLE users ADD COLUMN role VARCHAR(16) NOT NULL DEFAULT 'student'"],
    ["first_name", "ALTER TABLE users ADD COLUMN first_name VARCHAR(100) NULL"],
    ["last_name", "ALTER TABLE users ADD COLUMN last_name VARCHAR(100) NULL"],
    ["student_number", "ALTER TABLE users ADD COLUMN student_number VARCHAR(64) NULL"],
    ["class_group_id", "ALTER TABLE users ADD COLUMN class_group_id INT NULL"],
    ["is_demo", "ALTER TABLE users ADD COLUMN is_demo BOOLEAN NOT NULL DEFAULT TRUE"],
  ];
  for (const [column, statement] of migrations) if (!existingColumns.has(column)) await pool.query(statement);
  const emailIndex = await rows("SELECT INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='email'");
  if (!emailIndex.length) await pool.query("ALTER TABLE users ADD UNIQUE KEY uq_users_email (email)");
  const classFk = await rows("SELECT CONSTRAINT_NAME FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='class_group_id' AND REFERENCED_TABLE_NAME='class_groups'");
  if (!classFk.length) await pool.query("ALTER TABLE users ADD CONSTRAINT fk_user_class_group FOREIGN KEY (class_group_id) REFERENCES class_groups(id) ON DELETE SET NULL");
  const existing = await one("SELECT id FROM users LIMIT 1");
  if (existing) return;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const skillIds: number[] = [];
    const lessonIds: number[] = [];
    for (const [unitOrder, unitData] of seedData.UNITS.entries()) {
      const [unitResult] = await connection.execute<any>(
        "INSERT INTO units (title, description, order_index, color_theme) VALUES (?, ?, ?, ?)",
        [unitData.title, unitData.description, unitOrder, unitData.color_theme],
      );
      const unitId = Number(unitResult.insertId);
      for (const [skillOrder, skillData] of unitData.skills.entries()) {
        const [skillResult] = await connection.execute<any>(
          "INSERT INTO skills (unit_id, title, icon_name, order_index, description) VALUES (?, ?, ?, ?, '')",
          [unitId, skillData.title, skillData.icon, skillOrder],
        );
        const skillId = Number(skillResult.insertId);
        skillIds.push(skillId);
        for (const [lessonOrder, lessonData] of skillData.lessons.entries()) {
          const [lessonResult] = await connection.execute<any>(
            "INSERT INTO lessons (skill_id, title, order_index, xp_reward) VALUES (?, ?, ?, 10)",
            [skillId, `${skillData.title} ${lessonOrder + 1}`, lessonOrder],
          );
          const lessonId = Number(lessonResult.insertId);
          lessonIds.push(lessonId);
          for (const [exerciseOrder, exercise] of lessonData.entries()) {
            await connection.execute(
              "INSERT INTO exercises (lesson_id, type, prompt, payload, correct_answer, order_index) VALUES (?, ?, ?, ?, ?, ?)",
              [lessonId, exercise.type, exercise.prompt, JSON.stringify(exercise.payload), exercise.correct_answer, exerciseOrder],
            );
          }
        }
      }
    }
    for (const [code, title, description, icon, type, value] of seedData.ACHIEVEMENTS) {
      await connection.execute(
        "INSERT INTO achievements (code, title, description, icon_name, requirement_type, requirement_value) VALUES (?, ?, ?, ?, ?, ?)",
        [code, title, description, icon, type, value],
      );
    }
    const [learnerResult] = await connection.execute<any>(
      "INSERT INTO users (username, display_name, avatar_emoji, streak, longest_streak, total_xp, hearts, max_hearts, gems, daily_xp_goal, last_active_date) VALUES ('abhijit', 'Abhijit', '🦉', 3, 5, 150, 5, 5, 500, 50, DATE_SUB(CURDATE(), INTERVAL 1 DAY))",
    );
    const learnerId = Number(learnerResult.insertId);
    for (const [index, skillId] of skillIds.entries()) {
      const status = index === 0 ? "completed" : index === 1 ? "available" : "locked";
      const crowns = index === 0 ? 1 : 0;
      const completed = index === 1 ? 1 : 0;
      await connection.execute(
        "INSERT INTO user_skill_progress (user_id, skill_id, status, crowns, lessons_completed) VALUES (?, ?, ?, ?, ?)",
        [learnerId, skillId, status, crowns, completed],
      );
    }
    for (const [daysAgo, xp] of [[1, 60], [2, 50], [3, 40]]) {
      await connection.execute(
        "INSERT INTO daily_activity (user_id, activity_date, xp_earned) VALUES (?, DATE_SUB(CURDATE(), INTERVAL ? DAY), ?)",
        [learnerId, daysAgo, xp],
      );
    }
    if (lessonIds[0]) {
      await connection.execute(
        "INSERT INTO user_lesson_completions (user_id, lesson_id, xp_earned, accuracy) VALUES (?, ?, 10, 100)",
        [learnerId, lessonIds[0]],
      );
    }
    for (const [username, displayName, emoji, weeklyXp] of seedData.RIVAL_USERS) {
      const [rivalResult] = await connection.execute<any>(
        "INSERT INTO users (username, display_name, avatar_emoji, total_xp) VALUES (?, ?, ?, ?)",
        [username, displayName, emoji, Number(weeklyXp) * 2],
      );
      await connection.execute(
        "INSERT INTO daily_activity (user_id, activity_date, xp_earned) VALUES (?, DATE_SUB(CURDATE(), INTERVAL 1 DAY), ?)",
        [Number(rivalResult.insertId), Number(weeklyXp)],
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export function ensureDatabase(): Promise<void> {
  if (!globalDb.lingoReady) {
    globalDb.lingoReady = initialize().catch((cause) => {
      globalDb.lingoReady = undefined;
      throw cause;
    });
  }
  return globalDb.lingoReady;
}

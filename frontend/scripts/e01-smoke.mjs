// Run only against an explicitly verified isolated staging instance. No passwords in Git.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const required = (key) => {
  const value = process.env[key];
  if (!value) throw Error(`Missing ${key}`);
  return value;
};
const origin = new URL(required("LINGO_E01_TEST_ORIGIN"));
const expected = new URL(required("LINGO_E01_EXPECTED_TEST_ORIGIN"));
const production = new URL(required("LINGO_E01_PRODUCTION_ORIGIN"));
assert.equal(required("LINGO_E01_CONFIRM"), "isolated-test");
assert.equal(origin.origin, expected.origin, "Unexpected test target");
assert.notEqual(origin.hostname, production.hostname, "Never run against the published site");
assert.notEqual(origin.hostname, "lingo.x.net.do", "Never run against production");
assert.equal(origin.pathname, "/", "Pass an origin, not a path");
assert.ok(origin.protocol === "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname));

const teacherEmail = required("LINGO_E01_TEACHER_EMAIL");
assert.ok(teacherEmail.endsWith("@example.invalid"), "Use a synthetic teacher email");
const teacherPassword = required("LINGO_E01_TEACHER_PASSWORD");
const setupToken = required("LINGO_E01_TEACHER_SETUP_TOKEN");
const unique = randomUUID().slice(0, 8);
const studentPassword = randomUUID();

function session() {
  let cookie = "";
  return async (path, { method = "GET", body, status = 200, headers = {} } = {}) => {
    const response = await fetch(new URL(path, origin), {
      method, redirect: "error",
      headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), ...headers },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    assert.equal(response.status, status, `${method} ${path}: unexpected status`);
    const newCookie = response.headers.get("set-cookie");
    if (newCookie) cookie = newCookie.split(";")[0];
    return response.json();
  };
}

const anonymous = session();
await anonymous("/api/auth/me", { status: 401 });
const teacher = session();
const teacherFixture = { first_name: "E01", last_name: "Docente", email: teacherEmail, password: teacherPassword };
let teacherUser;
try {
  const result = await teacher("/api/auth/login", { method: "POST", body: { email: teacherEmail, password: teacherPassword } });
  teacherUser = result.user;
} catch (error) {
  if (error.actual !== 401) throw error;
  const result = await teacher("/api/auth/register", { method: "POST", body: teacherFixture });
  teacherUser = result.user;
}
if (teacherUser.role !== "admin") {
  await teacher("/api/auth/activate-teacher", { method: "POST", body: { admin_setup_token: setupToken } });
}
assert.equal((await teacher("/api/auth/me")).user.role, "admin");
console.log("PASS teacher authentication and role");

const groups = [];
for (const section of ["A", "B"]) {
  const group = await teacher("/api/admin/classes", {
    method: "POST", status: 201, body: { course_name: `E01 synthetic ${unique}`, section_name: section },
  });
  groups.push(group);
}
assert.notEqual(groups[0].id, groups[1].id);

const users = [];
for (const [index, group] of groups.entries()) {
  const learner = session();
  const fixture = {
    first_name: "E01", last_name: `Alumno ${index + 1}`,
    email: `e01-${unique}-${index}@example.invalid`,
    password: studentPassword, class_group_id: group.id, student_number: String(index + 1),
  };
  const registered = await learner("/api/auth/register", { method: "POST", body: fixture });
  const account = (await learner("/api/auth/me")).user;
  assert.equal(account.id, registered.user.id);
  assert.equal(account.role, "student");
  assert.equal(Number(account.class_group_id), Number(group.id));
  await learner("/api/admin/overview", { status: 403 });
  await learner("/api/auth/logout", { method: "POST" });
  await learner("/api/auth/me", { status: 401 });
  const login = await learner("/api/auth/login", { method: "POST", body: { email: fixture.email, password: studentPassword } });
  assert.equal(login.user.id, account.id);
  assert.equal(Number(login.user.class_group_id), Number(group.id));
  users.push({ learner, account });
}
console.log("PASS two distinct groups, student login/logout and persisted group membership");

for (const [index, user] of users.entries()) {
  const other = users[1 - index].account;
  const actual = (await user.learner("/api/auth/me", { headers: { "X-User-Id": String(other.id) } })).user;
  assert.equal(actual.id, user.account.id);
}
const overview = await teacher("/api/admin/overview");
for (const user of users) {
  assert.ok(overview.students.some((record) => record.id === user.account.id && Number(record.class_group_id) === Number(user.account.class_group_id)));
}
console.log("PASS identity is session-bound; teacher can see both synthetic accounts");
console.log("Smoke test complete. Content-by-subject authorization is E03; restore and restart checks are separate E01 steps.");

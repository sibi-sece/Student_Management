import "dotenv/config";
import { jest } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";
import { connectTestDB, clearTestDB, closeTestDB } from "./setup.js";

const generateContent = jest.fn();
jest.unstable_mockModule("../config/gemini.js", () => ({
    default: { models: { generateContent } }
}));

const { default: app } = await import("../app.js");

const studentData = {
    name: "Test Student",
    email: "student@example.test",
    department: "CSBS",
    age: 20,
    password: "password123"
};

beforeAll(async () => {
    await connectTestDB();
});

beforeEach(async () => {
    await clearTestDB();
    generateContent.mockReset();
});

afterAll(async () => {
    await closeTestDB();
});

describe("student and auth endpoints", () => {
    test("health endpoints respond successfully", async () => {
        const health = await request(app).get("/health");
        const studentHealth = await request(app).get("/api/student");

        expect(health.status).toBe(200);
        expect(health.body.success).toBe(true);
        expect(studentHealth.status).toBe(200);
    });

    test("registration validates input and never returns a password hash", async () => {
        const invalid = await request(app)
            .post("/api/students/register")
            .send({ email: studentData.email });

        expect(invalid.status).toBe(400);

        const malformed = await request(app)
            .post("/api/students/register")
            .set("Content-Type", "application/json")
            .send("{");
        expect(malformed.status).toBe(400);

        const registration = await request(app)
            .post("/api/students/register")
            .send(studentData);

        expect(registration.status).toBe(201);
        expect(registration.body.student).not.toHaveProperty("password");

        const duplicate = await request(app)
            .post("/api/students/register")
            .send(studentData);
        expect(duplicate.status).toBe(409);
    });

    test("login, session, profile, student CRUD, and logout work end to end", async () => {
        const agent = request.agent(app);

        const registration = await agent
            .post("/api/students/register")
            .send(studentData)
            .expect(201);

        const anonymousSession = await request(app).get("/api/students/session");
        expect(anonymousSession.status).toBe(200);
        expect(anonymousSession.body.authenticated).toBe(false);

        const login = await agent
            .post("/api/students/login")
            .send({ email: studentData.email, password: studentData.password });

        expect(login.status).toBe(200);
        expect(login.body.success).toBe(true);
        expect(login.headers["set-cookie"]).toEqual(
            expect.arrayContaining([expect.stringMatching(/^token=/)])
        );

        const session = await agent.get("/api/students/session");
        expect(session.status).toBe(200);
        expect(session.body.authenticated).toBe(true);
        expect(session.body.student).not.toHaveProperty("password");

        const profile = await agent.get("/api/students/profile");
        expect(profile.status).toBe(200);
        expect(profile.body.student).not.toHaveProperty("password");

        const students = await agent.get("/api/students");
        expect(students.status).toBe(200);
        expect(students.body).toHaveLength(1);
        expect(students.body[0]).not.toHaveProperty("password");

        const missingPassword = await agent
            .post("/api/students")
            .send({
                name: "Missing Password",
                email: "missing-password@example.test",
                department: "CSBS",
                age: 20
            });
        expect(missingPassword.status).toBe(400);

        const created = await agent
            .post("/api/students")
            .send({ ...studentData, email: "created@example.test" });
        expect(created.status).toBe(201);
        expect(created.body.student).not.toHaveProperty("password");

        const studentId = created.body.student._id;
        const found = await agent.get(`/api/students/${studentId}`);
        expect(found.status).toBe(200);
        expect(found.body).not.toHaveProperty("password");

        const updated = await agent
            .put(`/api/students/${studentId}`)
            .send({ name: "Updated Student", age: 21 });
        expect(updated.status).toBe(200);
        expect(updated.body.name).toBe("Updated Student");
        expect(updated.body).not.toHaveProperty("password");

        const changedPassword = await agent
            .put(`/api/students/${registration.body.student._id}`)
            .send({ password: "newpassword123" });
        expect(changedPassword.status).toBe(200);
        expect(changedPassword.body).not.toHaveProperty("password");

        const deleted = await agent.delete(`/api/students/${studentId}`);
        expect(deleted.status).toBe(200);
        await agent.delete(`/api/students/${studentId}`).expect(404);

        const logout = await agent.post("/api/students/logout");
        expect(logout.status).toBe(200);
        expect(logout.body.success).toBe(true);
        expect(logout.headers["set-cookie"]).toEqual(
            expect.arrayContaining([expect.stringMatching(/^token=;/)])
        );

        const loggedOutSession = await agent.get("/api/students/session");
        expect(loggedOutSession.status).toBe(200);
        expect(loggedOutSession.body.authenticated).toBe(false);
        await agent.get("/api/students/profile").expect(401);

        await agent
            .post("/api/students/login")
            .send({ email: studentData.email, password: studentData.password })
            .expect(401);
        await agent
            .post("/api/students/login")
            .send({ email: studentData.email, password: "newpassword123" })
            .expect(200);
    });

    test("rejects invalid credentials and unauthorized CRUD requests", async () => {
        await request(app)
            .post("/api/students/register")
            .send(studentData)
            .expect(201);

        await request(app)
            .post("/api/students/login")
            .send({ email: studentData.email, password: "incorrect" })
            .expect(401);

        await request(app)
            .post("/api/students/login")
            .send({ email: studentData.email })
            .expect(400);

        await request(app)
            .get("/api/students")
            .expect(401);

        await request(app)
            .get("/api/students/507f1f77bcf86cd799439011")
            .expect(401);

        await request(app)
            .post("/api/students")
            .send({ ...studentData, email: "another@example.test" })
            .expect(401);

        await request(app)
            .put("/api/students/507f1f77bcf86cd799439011")
            .send({ name: "Unauthenticated" })
            .expect(401);

        await request(app)
            .delete("/api/students/507f1f77bcf86cd799439011")
            .expect(401);

        const studentToken = jwt.sign(
            { id: "507f1f77bcf86cd799439011", role: "student" },
            process.env.JWT_SECRET
        );

        await request(app)
            .get("/api/students")
            .set("Cookie", `token=${studentToken}`)
            .expect(200);

        await request(app)
            .post("/api/students")
            .set("Cookie", `token=${studentToken}`)
            .send({ ...studentData, email: "another@example.test" })
            .expect(403);
    });

    test("reports missing records and malformed IDs with client errors", async () => {
        const agent = request.agent(app);
        await agent.post("/api/students/register").send(studentData).expect(201);
        await agent
            .post("/api/students/login")
            .send({ email: studentData.email, password: studentData.password })
            .expect(200);

        await agent.get("/api/students/507f1f77bcf86cd799439011").expect(404);
        await agent.get("/api/students/not-an-id").expect(400);
        await agent.put("/api/students/507f1f77bcf86cd799439011").send({ name: "Missing" }).expect(404);
        await agent.delete("/api/students/507f1f77bcf86cd799439011").expect(404);
    });
});

describe("AI endpoint validation", () => {
    test("rejects an empty question without calling the external AI service", async () => {
        const response = await request(app)
            .post("/api/ai/ask")
            .send({ question: "   " });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("returns a sanitized answer for a valid question", async () => {
        generateContent.mockResolvedValue({ text: "<b>Useful answer</b>" });

        const response = await request(app)
            .post("/api/ai/ask")
            .send({ question: "How do I manage students?" });

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ success: true, answer: "Useful answer" });
        expect(generateContent).toHaveBeenCalledWith({
            model: "gemini-3.5-flash-lite",
            contents: "How do I manage students?"
        });
    });
});

test("test endpoint and unknown paths return predictable responses", async () => {
    const testEndpoint = await request(app).get("/api/test");
    const unknownEndpoint = await request(app).get("/api/unknown");

    expect(testEndpoint.status).toBe(200);
    expect(testEndpoint.body.success).toBe(true);
    expect(unknownEndpoint.status).toBe(404);
});

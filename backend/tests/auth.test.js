
import dns from "node:dns";
import { jest } from "@jest/globals";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import dotenv from "dotenv";
dotenv.config();

import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import app from "../app.js";
import User from "../models/User.js";

jest.setTimeout(30000);

let counter = 0;

const createEmail = () => {
    counter++;
    return `auth-test-${Date.now()}-${counter}@example.com`;
};

// Connect to MongoDB
beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 30000
    });
});

// Delete only test users
afterEach(async () => {
    await User.deleteMany({
        email: { $regex: /^auth-test-/ }
    });
});

// Close MongoDB connection
afterAll(async () => {
    await mongoose.disconnect();
});

// Helper function to create a test user
const createTestUser = async () => {
    const password = "Password123";

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name: "Test User",
        email: createEmail(),
        password: hashedPassword,
        role: "Member"
    });

    return { user, password };
};

describe("Authentication API", () => {

    // TEST 1: Register a user
    test("should register a user successfully", async () => {
        const email = createEmail();

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email,
                password: "Password123",
                role: "Member"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.message).toBe("User registered successfully");
        expect(response.body.user.name).toBe("Test User");
        expect(response.body.user.email).toBe(email);
        expect(response.body.user.role).toBe("Member");
        expect(response.body.user.password).toBeUndefined();
    });

    // TEST 2: Reject registration without required fields
    test("should reject registration without required fields", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                email: createEmail(),
                password: "Password123"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message)
            .toBe("Name, email and password are required");
    });

    // TEST 3: Reject short password
    test("should reject password shorter than 8 characters", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: createEmail(),
                password: "123"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message)
            .toBe("Password must be at least 8 characters");
    });

    // TEST 4: Reject duplicate email
    test("should reject an already registered email", async () => {
        const email = createEmail();

        await User.create({
            name: "Existing User",
            email,
            password: await bcrypt.hash("Password123", 12),
            role: "Member"
        });

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Another User",
                email,
                password: "Password123"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("User already exists");
    });

    // TEST 5: Reject invalid role
    test("should reject an invalid role", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: createEmail(),
                password: "Password123",
                role: "Manager"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message)
            .toBe("Role must be Admin or Member");
    });

    // TEST 6: Login with valid credentials
    test("should login with valid credentials", async () => {
        const { user, password } = await createTestUser();

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe("Login successful");
        expect(response.body.token).toBeDefined();
        expect(response.body.user.email).toBe(user.email);

        const decoded = jwt.verify(
            response.body.token,
            process.env.JWT_SECRET
        );

        expect(decoded.userId).toBe(user._id.toString());
    });

    // TEST 7: Reject incorrect password
    test("should reject login with incorrect password", async () => {
        const { user } = await createTestUser();

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password: "WrongPassword123"
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe("Invalid password");
    });

    // TEST 8: Reject invalid email
    test("should reject login with an unregistered email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: createEmail(),
                password: "Password123"
            });

        expect(response.statusCode).toBe(404);
        expect(response.body.message)
            .toBe("Invalid email or password");
    });

    // TEST 9: Reject login without credentials
    test("should reject login without email and password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body.message)
            .toBe("Email and password are required");
    });

});

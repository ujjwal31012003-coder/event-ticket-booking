const request = require("supertest");
const app = require("../src/app");
const prisma = require("../src/config/prisma");

describe("User Registration", () => {

    // Clean database before every test
    beforeEach(async () => {
        await prisma.booking.deleteMany();
        await prisma.user.deleteMany();
    });

    // TEST 1: Successful registration
    test("should register a new user successfully", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Rahul",
                email: "rahul123@gmail.com",
                password: "rahul123"
            });

        expect(response.statusCode).toBe(201);

        expect(response.body.message)
            .toBe("User registered successfully");

        expect(response.body.user.email)
            .toBe("rahul123@gmail.com");

        expect(response.body.user.role).toBe("USER");

        expect(response.body.user.password).toBeUndefined();

        const savedUser = await prisma.user.findUnique({
            where: {
                email: "rahul123@gmail.com"
            }
        });

        expect(savedUser).not.toBeNull();
        expect(savedUser.password).not.toBe("rahul123");
    });


    // TEST 2: Missing fields
    test("should reject registration when fields are missing", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Rahul"
            });

        expect(response.statusCode).toBe(400);

        expect(response.body.message)
            .toBe("All fields are required");
    });


    // TEST 3: Short password
    test("should reject password shorter than 6 characters", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Rahul",
                email: "rahul@gmail.com",
                password: "123"
            });

        expect(response.statusCode).toBe(400);
    });


    // TEST 4: Duplicate email
    test("should reject duplicate email registration", async () => {

        const user = {
            name: "Rahul",
            email: "rahul@gmail.com",
            password: "rahul123"
        };

        await request(app)
            .post("/api/auth/register")
            .send(user);

        const response = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(response.statusCode).toBe(409);

        expect(response.body.message)
            .toBe("Email already registered");
    });


    // Close database connection
    afterAll(async () => {
        await prisma.$disconnect();
    });

});
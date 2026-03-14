const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server'); // Adjust path if needed

// You might need to get the User model directly if it's not exposed elsewhere
const User = mongoose.model('User');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  // Clean up the user collection after each test
  await User.deleteMany({});
});

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new student successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'student@test.com',
          password: 'password123',
          name: 'Test Student',
        });
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('ok', true);
      expect(res.body).toHaveProperty('id');

      const user = await User.findOne({ email: 'student@test.com' });
      expect(user).not.toBeNull();
      expect(user.role).toBe('student');
    });

    it('should register a new admin successfully with the correct key', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'admin@test.com',
          password: 'password123',
          name: 'Test Admin',
          role: 'admin',
          adminSetupKey: process.env.ADMIN_SETUP_KEY,
        });
      expect(res.statusCode).toEqual(200);

      const user = await User.findOne({ email: 'admin@test.com' });
      expect(user).not.toBeNull();
      expect(user.role).toBe('admin');
    });

    it('should fail to register an admin with an incorrect key', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'fakeadmin@test.com',
          password: 'password123',
          name: 'Fake Admin',
          role: 'admin',
          adminSetupKey: 'wrong-key',
        });
      expect(res.statusCode).toEqual(403);
      expect(res.body).toHaveProperty('error', 'Invalid adminSetupKey');
    });

    it('should fail if email is already registered', async () => {
      await User.create({
        email: 'student@test.com',
        passwordHash: 'somehash',
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'student@test.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Email already registered');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a user to log in with
      const passwordHash = await require('bcryptjs').hash('password123', 10);
      await User.create({
        email: 'student@test.com',
        passwordHash,
        name: 'Test Student',
        role: 'student',
      });
    });

    it('should log in a user successfully and return a token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'student@test.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe('student@test.com');
    });

    it('should fail with incorrect password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'student@test.com',
          password: 'wrongpassword',
        });

      expect(res.statusCode).toEqual(401);
      expect(res.body).toHaveProperty('error', 'Invalid credentials');
    });

    it('should fail if user does not exist', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nouser@test.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(401);
      expect(res.body).toHaveProperty('error', 'Invalid credentials');
    });
  });
});

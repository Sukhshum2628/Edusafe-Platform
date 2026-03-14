const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');

// Get models
const User = mongoose.model('User');
const UserPushToken = mongoose.model('UserPushToken');

let mongoServer;
let adminToken;
let studentToken;
let studentUser;

// Mock the global fetch function used by sendExpoPush
global.fetch = jest.fn();

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  // Reset mocks before each test
  fetch.mockClear();

  // Create users and log them in
  [studentUser] = await Promise.all([
    User.create({
      email: 'student@notify.test',
      passwordHash: await require('bcryptjs').hash('password123', 10),
      name: 'Notify Student',
      role: 'student',
    }),
    User.create({
      email: 'admin@notify.test',
      passwordHash: await require('bcryptjs').hash('password123', 10),
      name: 'Notify Admin',
      role: 'admin',
    }),
  ]);

  const studentLoginRes = await request(app).post('/api/auth/login').send({ email: studentUser.email, password: 'password123' });
  const adminLoginRes = await request(app).post('/api/auth/login').send({ email: 'admin@notify.test', password: 'password123' });
  studentToken = studentLoginRes.body.token;
  adminToken = adminLoginRes.body.token;
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

describe('Notifications API', () => {
  const validExpoToken = 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]';

  describe('Push Token Management', () => {
    it('should allow a user to register a push token', async () => {
      const res = await request(app)
        .post('/api/me/push-tokens')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ token: validExpoToken });

      expect(res.statusCode).toEqual(200);
      expect(res.body.ok).toBe(true);

      const pushToken = await UserPushToken.findOne({ userId: studentUser._id, token: validExpoToken });
      expect(pushToken).not.toBeNull();
      expect(pushToken.enabled).toBe(true);
    });

    it('should allow a user to disable a push token', async () => {
      await UserPushToken.create({ userId: studentUser._id, token: validExpoToken });

      const res = await request(app)
        .delete('/api/me/push-tokens')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ token: validExpoToken });

      expect(res.statusCode).toEqual(200);
      const pushToken = await UserPushToken.findOne({ userId: studentUser._id, token: validExpoToken });
      expect(pushToken.enabled).toBe(false);
    });
  });

  describe('Admin Broadcast', () => {
    it('should allow an admin to send a broadcast to all users', async () => {
      // Setup: Register a token for the student
      await UserPushToken.create({ userId: studentUser._id, token: validExpoToken, enabled: true });

      // Mock a successful response from Expo's API
      fetch.mockResolvedValue(Promise.resolve({
        json: () => Promise.resolve({ data: [{ status: 'ok' }] }),
      }));

      const res = await request(app)
        .post('/api/admin/notifications/broadcast')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Test Broadcast',
          body: 'This is a test.',
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.totalSent).toBe(1);

      // Verify that fetch was called with the correct payload
      expect(fetch).toHaveBeenCalledTimes(1);
      const fetchBody = JSON.parse(fetch.mock.calls[0][1].body);
      expect(fetchBody[0].to).toBe(validExpoToken);
      expect(fetchBody[0].title).toBe('Test Broadcast');
    });

    it('should not send to users who have disabled announcements', async () => {
        // Setup: Register a token for the student but disable announcements
        await UserPushToken.create({ userId: studentUser._id, token: validExpoToken, enabled: true });
        const UserNotificationPrefs = mongoose.model('UserNotificationPrefs');
        await UserNotificationPrefs.create({ userId: studentUser._id, announcements: false });
  
        fetch.mockResolvedValue(Promise.resolve({ json: () => Promise.resolve({ data: [] }) }));
  
        const res = await request(app)
          .post('/api/admin/notifications/broadcast')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ title: 'Test Broadcast' });
  
        expect(res.statusCode).toEqual(200);
        expect(res.body.totalSent).toBe(0);
        expect(fetch).not.toHaveBeenCalled();
      });
  });
});

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');

// Get models
const User = mongoose.model('User');
const Quiz = mongoose.model('Quiz');
const Module = mongoose.model('Module');
const Attempt = mongoose.model('Attempt');
const PointsTxn = mongoose.model('PointsTxn');
const UserBadge = mongoose.model('UserBadge');

let mongoServer;
let adminToken;
let studentToken;
let adminUser;
let studentUser;

// ---- Test Setup ----
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// Before each test, create and log in an admin and a student
beforeEach(async () => {
  // Create users
  const adminPassword = 'admin123';
  const studentPassword = 'student123';
  const adminPasswordHash = await require('bcryptjs').hash(adminPassword, 10);
  const studentPasswordHash = await require('bcryptjs').hash(studentPassword, 10);

  [adminUser, studentUser] = await Promise.all([
    User.create({
      email: 'admin@content.test',
      passwordHash: adminPasswordHash,
      name: 'Content Admin',
      role: 'admin',
    }),
    User.create({
      email: 'student@content.test',
      passwordHash: studentPasswordHash,
      name: 'Content Student',
      role: 'student',
    }),
  ]);

  // Log in users to get tokens
  const adminLoginRes = await request(app).post('/api/auth/login').send({ email: adminUser.email, password: adminPassword });
  const studentLoginRes = await request(app).post('/api/auth/login').send({ email: studentUser.email, password: studentPassword });

  adminToken = adminLoginRes.body.token;
  studentToken = studentLoginRes.body.token;
});

afterEach(async () => {
  // Clear all collections after each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// ---- Test Suites ----
describe('Content & Quiz API', () => {
  let quizId;
  let moduleId;

  it('Admin should be able to create a new quiz', async () => {
    const res = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Fire Safety Basics',
        questions: [
          { q: 'What is the first step in case of a fire?', options: ['Panic', 'Sound the alarm', 'Grab your belongings'], correctIndex: 1 },
        ],
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('id');
    quizId = res.body.id;

    const quiz = await Quiz.findById(quizId);
    expect(quiz).not.toBeNull();
    expect(quiz.title).toBe('Fire Safety Basics');
  });

  it('Admin should be able to create and publish a module', async () => {
    // First, create a quiz to link to
    const quizRes = await request(app).post('/api/quizzes').set('Authorization', `Bearer ${adminToken}`).send({ title: 'Test Quiz', questions: [{ q: '1+1?', options: ['2'], correctIndex: 0 }] });
    quizId = quizRes.body.id;

    // Then, create the module
    const moduleRes = await request(app)
      .post('/api/modules')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Test Module',
        hazardType: 'fire',
        content: 'This is a test module.',
        quizId: quizId,
      });
    
    expect(moduleRes.statusCode).toEqual(200);
    expect(moduleRes.body).toHaveProperty('id');
    moduleId = moduleRes.body.id;

    // Now, publish the module
    const publishRes = await request(app)
      .post(`/api/modules/${moduleId}/publish`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send();

    expect(publishRes.statusCode).toEqual(200);
    expect(publishRes.body.published).toBe(true);
  });

  it('Student should NOT be able to create a quiz', async () => {
    const res = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Student Quiz', questions: [] });

    expect(res.statusCode).toEqual(403); // Forbidden
  });

  describe('Student Quiz Submission Flow', () => {
    beforeEach(async () => {
      // Create and publish a quiz and module for the student to take
      const quizRes = await request(app).post('/api/quizzes').set('Authorization', `Bearer ${adminToken}`).send({
        title: 'Public Quiz',
        questions: [
          { q: 'Q1', options: ['A', 'B'], correctIndex: 0 },
          { q: 'Q2', options: ['C', 'D'], correctIndex: 1 },
        ],
      });
      quizId = quizRes.body.id;

      const moduleRes = await request(app).post('/api/modules').set('Authorization', `Bearer ${adminToken}`).send({ title: 'Public Module', hazardType: 'earthquake', quizId });
      moduleId = moduleRes.body.id;

      await request(app).post(`/api/modules/${moduleId}/publish`).set('Authorization', `Bearer ${adminToken}`);
    });

    it('Student should be able to see published content', async () => {
      const res = await request(app).get('/api/content');
      expect(res.statusCode).toEqual(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('Public Module');
    });

    it('Student should be able to fetch a quiz and not see the correct answers', async () => {
        const res = await request(app).get(`/api/quizzes/${quizId}`).set('Authorization', `Bearer ${studentToken}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.title).toBe('Public Quiz');
        expect(res.body.questions[0]).not.toHaveProperty('correctIndex');
    });

    it('Student should be able to submit a quiz and receive points/badges', async () => {
      const submissionRes = await request(app)
        .post(`/api/quizzes/${quizId}/submit`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ answers: [0, 1] }); // Both correct

      expect(submissionRes.statusCode).toEqual(200);
      expect(submissionRes.body.score).toBe(100);
      expect(submissionRes.body.awardedPoints).toBe(50); // 20 for first attempt + 30 for mastery

      // Verify attempt was saved
      const attempt = await Attempt.findOne({ userId: studentUser._id, quizId: quizId });
      expect(attempt).not.toBeNull();
      expect(attempt.score).toBe(100);

      // Verify points were awarded
      const student = await User.findById(studentUser._id);
      expect(student.points).toBe(50);

      // Verify badges were granted
      const badges = await UserBadge.find({ userId: studentUser._id });
      expect(badges.length).toBe(2);
      const badgeCodes = badges.map(b => b.code);
      expect(badgeCodes).toContain('first_quiz');
      expect(badgeCodes).toContain('quiz_ace');
    });
  });
});

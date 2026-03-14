const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');

// Get models
const User = mongoose.model('User');
const Drill = mongoose.model('Drill');
const DrillRun = mongoose.model('DrillRun');
const DrillAssignment = mongoose.model('DrillAssignment');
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

beforeEach(async () => {
  // Create users and log them in
  [adminUser, studentUser] = await Promise.all([
    User.create({
      email: 'admin@drill.test',
      passwordHash: await require('bcryptjs').hash('password123', 10),
      name: 'Drill Admin',
      role: 'admin',
    }),
    User.create({
      email: 'student@drill.test',
      passwordHash: await require('bcryptjs').hash('password123', 10),
      name: 'Drill Student',
      role: 'student',
    }),
  ]);

  const adminLoginRes = await request(app).post('/api/auth/login').send({ email: adminUser.email, password: 'password123' });
  const studentLoginRes = await request(app).post('/api/auth/login').send({ email: studentUser.email, password: 'password123' });
  adminToken = adminLoginRes.body.token;
  studentToken = studentLoginRes.body.token;
});

afterEach(async () => {
  // Clear all collections
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// ---- Test Suites ----
describe('Drill Management API', () => {
  let drillId;
  let drillRunId;

  // Define a sample drill structure for reuse
  const sampleDrillPayload = {
    name: 'Advanced Fire Drill',
    hazardType: 'fire',
    description: 'A drill with multiple steps.',
    steps: [
      { id: 'step1', type: 'info', content: { text: 'The fire alarm has sounded.' } },
      { id: 'step2', type: 'question', content: { text: 'What is your location?', type: 'text' } },
      { id: 'step3', type: 'info', content: { text: 'Proceed to the nearest exit.' } },
    ],
  };

  describe('Admin Drill Flow', () => {
    it('should allow an admin to create a drill', async () => {
      const res = await request(app)
        .post('/api/admin/drills')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleDrillPayload);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('id');
      drillId = res.body.id;

      const drill = await Drill.findById(drillId);
      expect(drill).not.toBeNull();
      expect(drill.name).toBe('Advanced Fire Drill');
      expect(drill.steps.length).toBe(3);
    });

    it('should allow an admin to publish a drill', async () => {
      const drill = await Drill.create(sampleDrillPayload);
      const res = await request(app)
        .post(`/api/admin/drills/${drill._id}/publish`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send();

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toBe('published');
    });

    it('should allow an admin to assign a drill to a student', async () => {
      const drill = await Drill.create({ ...sampleDrillPayload, status: 'published' });
      const res = await request(app)
        .post(`/api/admin/drills/${drill._id}/assign`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ userIds: [studentUser._id] });

      expect(res.statusCode).toEqual(200);
      expect(res.body.count).toBe(1);

      const assignment = await DrillAssignment.findOne({ drillId: drill._id, userId: studentUser._id });
      expect(assignment).not.toBeNull();
    });
  });

  describe('Student Drill Lifecycle', () => {
    beforeEach(async () => {
      // Create, publish, and assign a drill before each student test
      const drill = await Drill.create({ ...sampleDrillPayload, status: 'published' });
      drillId = drill._id;
      await DrillAssignment.create({ drillId, userId: studentUser._id });
    });

    it('should allow a student to see their assigned drills', async () => {
      const res = await request(app)
        .get('/api/drills/published?assignedOnly=true')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0]._id).toBe(String(drillId));
    });

    it('should allow a student to start a drill and get the first step', async () => {
      const res = await request(app)
        .post(`/api/drills/${drillId}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('runId');
      expect(res.body.step.id).toBe('step1');
      drillRunId = res.body.runId;

      const run = await DrillRun.findById(drillRunId);
      expect(run).not.toBeNull();
      expect(run.status).toBe('active');
    });

    it('should allow a student to progress through and complete a drill', async () => {
      // 1. Start the drill
      const startRes = await request(app).post(`/api/drills/${drillId}/start`).set('Authorization', `Bearer ${studentToken}`);
      drillRunId = startRes.body.runId;

      // 2. Complete Step 1 (info)
      const step1Res = await request(app)
        .post(`/api/runs/${drillRunId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send();
      
      expect(step1Res.statusCode).toEqual(200);
      expect(step1Res.body.nextStep.id).toBe('step2');

      // 3. Complete Step 2 (question)
      const step2Res = await request(app)
        .post(`/api/runs/${drillRunId}/step/step2/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload: { answer: 'Main Lobby' } });

      expect(step2Res.statusCode).toEqual(200);
      expect(step2Res.body.nextStep.id).toBe('step3');

      // 4. Complete Step 3 (final step)
      const step3Res = await request(app)
        .post(`/api/runs/${drillRunId}/step/step3/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send();

      expect(step3Res.statusCode).toEqual(200);
      expect(step3Res.body.status).toBe('completed');
      expect(step3Res.body.nextStep).toBeNull();

      // 5. Verify gamification
      const student = await User.findById(studentUser._id);
      expect(student.points).toBe(50); // 10 for participation + 40 for completion

      const badge = await UserBadge.findOne({ userId: studentUser._id, code: 'drill_finisher' });
      expect(badge).not.toBeNull();
    });
  });
});

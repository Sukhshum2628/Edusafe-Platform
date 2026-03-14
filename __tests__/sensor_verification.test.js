const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');

// Get models
const User = mongoose.model('User');
const Drill = mongoose.model('Drill');
const DrillRun = mongoose.model('DrillRun');
const DrillEvent = mongoose.model('DrillEvent');

let mongoServer;
let studentToken;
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
  // Create student
  studentUser = await User.create({
    email: 'sensor@test.com',
    passwordHash: 'hash',
    name: 'Sensor Student',
    role: 'student',
  });

  const loginRes = await request(app).post('/api/auth/login').send({ email: 'sensor@test.com', password: 'password' }); // Mock password check not needed if we sign token manually, but here we use real login route which requires valid hash match or mock.
  // Actually, easier to just sign token directly since we have the secret in env (or default)
  // But wait, server.js uses process.env.JWT_SECRET.
  // Let's just use the login route and simple password.
  // Wait, I didn't set the password correctly in create (raw hash).
  // Re-creating user properly.
  await User.deleteMany({});
  studentUser = await User.create({
    email: 'sensor@test.com',
    passwordHash: await require('bcryptjs').hash('password123', 10),
    name: 'Sensor Student',
    role: 'student',
  });
  
  const res = await request(app).post('/api/auth/login').send({ email: 'sensor@test.com', password: 'password123' });
  studentToken = res.body.token;
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// ---- Helpers ----
async function createDrillWithStep(verificationType, config) {
  const step = {
    id: 'step1',
    type: 'action', // or info
    verificationType,
    verificationConfig: config
  };
  const drill = await Drill.create({
    name: 'Sensor Test Drill',
    hazardType: 'fire',
    status: 'published',
    steps: [step]
  });
  return drill;
}

async function startRun(drillId) {
  const res = await request(app)
    .post(`/api/drills/${drillId}/start`)
    .set('Authorization', `Bearer ${studentToken}`);
  return res.body.runId;
}

async function simulateTimePass(runId, stepId, seconds) {
  // Update the step.viewed event to be in the past
  const past = new Date(Date.now() - seconds * 1000);
  await DrillEvent.updateOne(
    { runId, type: 'step.viewed', stepId },
    { $set: { ts: past } }
  );
}

// ---- Test Suites ----
describe('Sensor Verification System', () => {

  describe('Motion Verification', () => {
    let drillId;
    let runId;

    beforeEach(async () => {
      const drill = await createDrillWithStep('motion', { minDuration: 5, motionThreshold: 1.5 });
      drillId = drill._id;
      runId = await startRun(drillId);
      await simulateTimePass(runId, 'step1', 6); // Satisfy time lock
    });

    it('should PASS with valid sustained motion', async () => {
      // 1.5G threshold. Provide avg 2.0G with variance.
      const motionSamples = Array.from({ length: 10 }, (_, i) => ({ g: 2.0 + (Math.random() * 0.5) })); // Variance > 0
      
      const payload = {
        evidence: {
          maxGForce: 2.5,
          avgGForce: 2.0,
          motionSamples,
          appForegroundTime: 6000 // 100% attention
        }
      };

      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(200);
      expect(res.body.ok).toBe(true);
      expect(res.body.verificationScore).toBeGreaterThanOrEqual(0.8);
    });

    it('should FAIL if maxGForce is below threshold', async () => {
      const payload = {
        evidence: {
          maxGForce: 1.0, // < 1.5
          motionSamples: [{ g: 1.0 }],
          appForegroundTime: 6000
        }
      };

      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toMatch(/Motion too low/);
    });

    it('should FAIL if motion is artificial (perfect uniformity)', async () => {
      // Variance = 0
      const motionSamples = Array.from({ length: 10 }, () => ({ g: 2.0 }));
      
      const payload = {
        evidence: {
          maxGForce: 2.0,
          motionSamples,
          appForegroundTime: 6000
        }
      };

      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(400); // Score penalty makes it < 0.5
      expect(res.body.summary).toContain('Artificial Motion: Perfect uniformity detected (emulator?).');
    });

    it('should FAIL if motion is a single spike (not sustained)', async () => {
      // Only 1 sample > 1.5 (threshold)
      const motionSamples = Array.from({ length: 10 }, (_, i) => ({ g: i === 0 ? 3.0 : 1.0 }));
      
      const payload = {
        evidence: {
          maxGForce: 3.0,
          motionSamples,
          appForegroundTime: 6000
        }
      };

      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(400);
      expect(res.body.summary).toContain('Isolated Spike: Motion was not sustained (dropped phone?).');
    });
  });

  describe('Displacement Verification', () => {
    let drillId;
    let runId;

    beforeEach(async () => {
      // 20 meters in 10 seconds (2 m/s = walking/running)
      const drill = await createDrillWithStep('displacement', { minDuration: 10, minDistanceMeters: 20 });
      drillId = drill._id;
      runId = await startRun(drillId);
      await simulateTimePass(runId, 'step1', 10);
    });

    it('should PASS with valid walking path', async () => {
      const payload = {
        evidence: {
          distanceTraveled: 25, // > 20
          maxGForce: 1.5, // Moving implies accel
          appForegroundTime: 10000,
          // Simple samples without teleportation
          locationSamples: [
            { lat: 0, lng: 0, ts: 1000 },
            { lat: 0.0001, lng: 0, ts: 6000 }, // ~11m in 5s = 2.2 m/s
            { lat: 0.0002, lng: 0, ts: 11000 }
          ]
        }
      };

      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(200);
      expect(res.body.ok).toBe(true);
    });

    it('should FAIL if speed is unrealistic (>12 m/s)', async () => {
      // 150m in 10s = 15 m/s
      const payload = {
        evidence: {
          distanceTraveled: 150,
          maxGForce: 1.5,
          appForegroundTime: 10000
        }
      };

      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(400);
      expect(res.body.summary).some((s) => s.includes('Speed unrealistic'));
    });

    it('should FAIL on teleportation (instant jump)', async () => {
      const payload = {
        evidence: {
          distanceTraveled: 30,
          maxGForce: 1.5,
          appForegroundTime: 10000,
          locationSamples: [
            { lat: 0, lng: 0, ts: 1000 },
            { lat: 0.01, lng: 0, ts: 1500 } // HUGE jump in 0.5s
          ]
        }
      };

      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(400);
      expect(res.body.summary).some((s) => s.includes('Teleportation detected'));
    });

    it('should FAIL on impossible physics (distance without motion)', async () => {
      const payload = {
        evidence: {
          distanceTraveled: 60, // Moved far
          maxGForce: 1.01, // But accel is basically gravity (still)
          appForegroundTime: 10000
        }
      };

      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(400);
      expect(res.body.summary).toContain('Impossible Physics: Significant displacement with static accelerometer.');
    });
  });

  describe('Attention & Time Lock', () => {
    let drillId;
    let runId;

    beforeEach(async () => {
      const drill = await createDrillWithStep('manual', { minDuration: 10 });
      drillId = drill._id;
      runId = await startRun(drillId);
    });

    it('should FAIL if time lock is active', async () => {
      // Only 2s passed
      await simulateTimePass(runId, 'step1', 2);
      
      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload: { evidence: {} } });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toMatch(/Hold for \d+ more seconds/);
    });

    it('should penalize low attention', async () => {
      await simulateTimePass(runId, 'step1', 10);
      
      // Foreground time 1s out of 10s = 10% ratio
      const payload = {
        evidence: {
          appForegroundTime: 1000,
          screenEvents: [],
          maxGForce: 1.0
        }
      };

      // Depending on other penalties, this might pass with warning or fail.
      // With manual/stillness, base is 1.0. 
      // Low attention penalty -0.2. 
      // Score = 0.8. Should PASS.
      
      const res = await request(app)
        .post(`/api/runs/${runId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      expect(res.statusCode).toBe(200);
      expect(res.body.verificationScore).toBeLessThan(1.0); // Should be penalized
    });

    it('should penalize high distraction (toggles)', async () => {
        await simulateTimePass(runId, 'step1', 10);
        
        // 10 toggles in 10s = 1 toggle/s. Threshold is > 0.5 toggle/s.
        const screenEvents = Array.from({ length: 10 }, () => ({ ts: Date.now() }));
        
        const payload = {
          evidence: {
            appForegroundTime: 10000,
            screenEvents,
            maxGForce: 1.0
          }
        };
  
        const res = await request(app)
          .post(`/api/runs/${runId}/step/step1/complete`)
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ payload });
  
        expect(res.statusCode).toBe(200);
        // Penalty -0.15. Score 0.85 -> Pass. 
        // Note: If strictness increases, this might become a warning/fail.
        expect(res.body.verificationScore).toBeCloseTo(0.85, 1);
      });
  });

  describe('Audit Logging', () => {
    it('should log verification results to DrillEvent', async () => {
      const drill = await createDrillWithStep('motion', { minDuration: 5, motionThreshold: 1.5 });
      const rId = await startRun(drill._id);
      await simulateTimePass(rId, 'step1', 6);

      const payload = {
        evidence: {
          maxGForce: 2.0,
          appForegroundTime: 6000
        }
      };

      await request(app)
        .post(`/api/runs/${rId}/step/step1/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ payload });

      // Check DB
      const event = await DrillEvent.findOne({ runId: rId, type: 'verification.passed' });
      expect(event).not.toBeNull();
      expect(event.payload.score).toBeDefined();
      expect(event.payload.summary).toBeInstanceOf(Array);
    });
  });

});

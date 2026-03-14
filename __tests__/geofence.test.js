const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');

// Get models
const User = mongoose.model('User');
const Zone = mongoose.model('Zone');
const Drill = mongoose.model('Drill');
const DrillRun = mongoose.model('DrillRun');
const DrillAssignment = mongoose.model('DrillAssignment');
const UserBadge = mongoose.model('UserBadge');
const UserPushToken = mongoose.model('UserPushToken');

let mongoServer;
let adminToken;
let studentToken;
let adminUser;
let studentUser;

// Mock the global fetch function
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
  fetch.mockClear();

  [adminUser, studentUser] = await Promise.all([
    User.create({ email: 'admin@geo.test', passwordHash: await require('bcryptjs').hash('p', 10), name: 'Geo Admin', role: 'admin' }),
    User.create({ email: 'student@geo.test', passwordHash: await require('bcryptjs').hash('p', 10), name: 'Geo Student', role: 'student' }),
  ]);

  const adminLoginRes = await request(app).post('/api/auth/login').send({ email: adminUser.email, password: 'p' });
  const studentLoginRes = await request(app).post('/api/auth/login').send({ email: studentUser.email, password: 'p' });
  adminToken = adminLoginRes.body.token;
  studentToken = studentLoginRes.body.token;
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

describe('Geofencing API', () => {
  const musterPoint = {
    name: 'Main Assembly Area',
    type: 'muster_point',
    center: { type: 'Point', coordinates: [-73.9857, 40.7484] }, // Long, Lat (NYC)
    radiusMeters: 100,
  };

  describe('Admin Zone Management', () => {
    it('should allow an admin to create a zone', async () => {
      const res = await request(app).post('/api/admin/zones').set('Authorization', `Bearer ${adminToken}`).send(musterPoint);
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('id');
      const zone = await Zone.findById(res.body.id);
      expect(zone).not.toBeNull();
      expect(zone.name).toBe(musterPoint.name);
    });

    it('should prevent a student from creating a zone', async () => {
      const res = await request(app).post('/api/admin/zones').set('Authorization', `Bearer ${studentToken}`).send(musterPoint);
      expect(res.statusCode).toEqual(403);
    });
  });

  describe('Muster Point Verification', () => {
    let drill, run;

    beforeEach(async () => {
      const zone = await Zone.create(musterPoint);
      drill = await Drill.create({ name: 'Muster Drill', hazardType: 'fire', status: 'published', musterPointZoneId: zone._id });
      await DrillAssignment.create({ drillId: drill._id, userId: studentUser._id });
      const startRes = await request(app).post(`/api/drills/${drill._id}/start`).set('Authorization', `Bearer ${studentToken}`);
      run = await DrillRun.findById(startRes.body.runId);
    });

    it('should successfully verify a user inside the muster point', async () => {
      const res = await request(app)
        .post(`/api/runs/${run._id}/verify-location`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ longitude: -73.9857, latitude: 40.7484 }); // Exact center

      expect(res.statusCode).toEqual(200);
      expect(res.body.isInside).toBe(true);

      const student = await User.findById(studentUser._id);
      expect(student.points).toBe(10 + 25); // 10 for start, 25 for muster
      const badge = await UserBadge.findOne({ userId: studentUser._id, code: 'muster_point_pro' });
      expect(badge).not.toBeNull();
    });

    it('should fail to verify a user outside the muster point', async () => {
        const res = await request(app)
          .post(`/api/runs/${run._id}/verify-location`)
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ longitude: -74.0, latitude: 40.75 }); // Clearly outside
  
        expect(res.statusCode).toEqual(200);
        expect(res.body.isInside).toBe(false);

        const student = await User.findById(studentUser._id);
        expect(student.points).toBe(10); // Only points for starting
      });
  });

  describe('Location-based Broadcast', () => {
    it('should include geofence data in the push notification payload', async () => {
        const dangerZone = await Zone.create({ name: 'Flood Zone A', type: 'danger_zone', center: { coordinates: [ -73.9, 40.7 ] }, radiusMeters: 500 });
        await UserPushToken.create({ userId: studentUser._id, token: 'ExponentPushToken[xyz]', enabled: true });

        fetch.mockResolvedValue(Promise.resolve({ json: () => Promise.resolve({ data: [{ status: 'ok' }] }) }));

        await request(app)
            .post('/api/admin/notifications/broadcast')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ title: 'Flood Warning', body: 'Evacuate!', zoneId: dangerZone._id });

        expect(fetch).toHaveBeenCalledTimes(1);
        const fetchBody = JSON.parse(fetch.mock.calls[0][1].body);
        const pushData = fetchBody[0].data;

        expect(pushData).toHaveProperty('geofence');
        expect(pushData.geofence.zoneId).toBe(String(dangerZone._id));
        expect(pushData.geofence.radius).toBe(500);
    });
  });
});

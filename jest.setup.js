// jest.setup.js

// This file runs before every test file.
// Use it to set up a consistent test environment.

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-jest';
process.env.ADMIN_SETUP_KEY = 'test-admin-key-for-jest';

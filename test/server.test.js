
require('dotenv').config();
const { mockFetch } = require('./mocks/newsMock');
const tap = require('tap');
const supertest = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const { connectTestDB } = require('../config/testDb');

const server = supertest(app);

const mockUser = {
    name: 'Clark Kent',
    email: 'clark@superman.com',
    password: 'Krypt()n8',
    preferences: ['movies', 'comics']
};

let token = '';

tap.before(async () => {
    await connectTestDB();

    // Clean test database before running tests
    await mongoose.connection.dropDatabase();
});

// Authentication tests

tap.test('POST /users/signup', async (t) => {
    const response = await server
        .post('/users/signup')
        .send(mockUser);

    t.equal(response.status, 200);
});

tap.test('POST /users/signup with missing email', async (t) => {
    const response = await server
        .post('/users/signup')
        .send({
            name: mockUser.name,
            password: mockUser.password
        });

    t.equal(response.status, 400);
});

tap.test('POST /users/login', async (t) => {
    const response = await server
        .post('/users/login')
        .send({
            email: mockUser.email,
            password: mockUser.password
        });

    t.equal(response.status, 200);
    t.hasOwnProp(response.body, 'token');

    token = response.body.token;
});

tap.test('POST /users/login with wrong password', async (t) => {
    const response = await server
        .post('/users/login')
        .send({
            email: mockUser.email,
            password: 'wrongpassword'
        });

    t.equal(response.status, 401);
});

// Preferences tests

tap.test('GET /users/preferences', async (t) => {
    const response = await server
        .get('/users/preferences')
        .set('Authorization', `Bearer ${token}`);

    t.equal(response.status, 200);
    t.hasOwnProp(response.body, 'preferences');
    t.same(response.body.preferences, mockUser.preferences);
});

tap.test('GET /users/preferences without token', async (t) => {
    const response = await server
        .get('/users/preferences');

    t.equal(response.status, 401);
});

tap.test('PUT /users/preferences', async (t) => {
    const response = await server
        .put('/users/preferences')
        .set('Authorization', `Bearer ${token}`)
        .send({
            preferences: ['movies', 'comics', 'games']
        });

    t.equal(response.status, 200);
});

tap.test('Check PUT /users/preferences', async (t) => {
    const response = await server
        .get('/users/preferences')
        .set('Authorization', `Bearer ${token}`);

    t.equal(response.status, 200);

    t.same(
        response.body.preferences,
        ['movies', 'comics', 'games']
    );
});

// News tests

tap.test('GET /news', async (t) => {
    const response = await server
        .get('/news')
        .set('Authorization', `Bearer ${token}`);

    t.equal(response.status, 200);
    t.hasOwnProp(response.body, 'news');
});

tap.test('GET /news without token', async (t) => {
    const response = await server.get('/news');

    t.equal(response.status, 401);
});

// Database cleanup
tap.teardown(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
});

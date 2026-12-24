const tap = require('tap');
const supertest = require('supertest');
const axios = require('axios');
const app = require('../app');
const newsService = require('../src/services/news.service');
const userRepository = require('../src/repositories/user.repository');
const cache = require('../src/config/cache');
const server = supertest(app);

const mockUser = {
    name: 'Clark Kent',
    email: 'clark@superman.com',
    password: 'Krypt()n8',
    preferences:['movies', 'comics']
};

let token = '';
let refreshCookie = '';

// Auth tests

tap.test('POST /register', async (t) => {
    const response = await server.post('/register').send({
        ...mockUser,
        email: `  ${mockUser.email.toUpperCase()} `
    });
    t.equal(response.status, 200);
    t.equal(response.body.email, mockUser.email);
    t.end();
});

tap.test('Test repository rejects duplicate normalized emails without replacing the user', async (t) => {
    const originalUser = await userRepository.findByEmail(mockUser.email);
    try {
        await userRepository.create({
            name: 'Another User',
            email: mockUser.email.toUpperCase(),
            passwordHash: 'test-hash'
        });
        t.fail('Expected duplicate email to be rejected');
    } catch (error) {
        t.equal(error.code, 11000);
    }

    const storedUser = await userRepository.findByEmail(mockUser.email);
    t.equal(storedUser.id, originalUser.id);
    t.equal((await userRepository.findById(originalUser.id)).id, originalUser.id);
    t.end();
});

tap.test('POST /register with missing email', async (t) => {
    const response = await server.post('/register').send({
        name: mockUser.name,
        password: mockUser.password
    });
    t.equal(response.status, 400);
    t.end();
});

tap.test('POST /register with invalid email', async (t) => {
    const response = await server.post('/register').send({
        ...mockUser,
        email: 'not-an-email'
    });
    t.equal(response.status, 400);
    t.end();
});

tap.test('POST /register with a missing password', async (t) => {
    const response = await server.post('/register').send({
        name: mockUser.name,
        email: mockUser.email
    });
    t.equal(response.status, 400);
    t.end();
});

tap.test('POST /register with a short password', async (t) => {
    const response = await server.post('/register').send({
        ...mockUser,
        password: 'short'
    });
    t.equal(response.status, 400);
    t.end();
});

tap.test('POST /login', async (t) => {
    const response = await server.post('/login').send({
        email: `  ${mockUser.email.toUpperCase()} `,
        password: mockUser.password
    });
    t.equal(response.status, 200);
    t.hasOwnProp(response.body, 'token');
    token = response.body.token;
    refreshCookie = response.headers['set-cookie']
        .find((cookie) => cookie.startsWith('refreshToken='))
        .split(';')[0];
    t.end();
});

tap.test('POST /login with wrong password', async (t) => {
    const response = await server.post('/login').send({
        email: mockUser.email,
        password: 'wrongpassword'
    });
    t.equal(response.status, 401);
    t.end();
});

tap.test('POST /refresh-token returns the login token field', async (t) => {
    const response = await server.post('/refresh-token').set('Cookie', refreshCookie);
    t.equal(response.status, 200);
    t.hasOwnProp(response.body, 'token');
    t.notOk(Object.prototype.hasOwnProperty.call(response.body, 'accessToken'));
    t.end();
});

// Preferences tests

tap.test('GET /preferences', async (t) => {
    const response = await server.get('/preferences').set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200);
    t.hasOwnProp(response.body, 'preferences');
    t.same(response.body.preferences, mockUser.preferences);
    t.end();
});

tap.test('GET /preferences without token', async (t) => {
    const response = await server.get('/preferences');
    t.equal(response.status, 401);
    t.end();
});

tap.test('PUT /preferences', async (t) => {
    const response = await server.put('/preferences').set('Authorization', `Bearer ${token}`).send({
        preferences: ['movies', 'comics', 'games'],
        language: 'en'
    });
    t.equal(response.status, 200);
});

tap.test('PUT /preferences rejects an invalid category', async (t) => {
    const response = await server.put('/preferences')
        .set('Authorization', `Bearer ${token}`)
        .send({ preferences: ['invalid-category'] });
    t.equal(response.status, 400);
    t.end();
});

tap.test('PUT /preferences rejects non-string categories', async (t) => {
    const response = await server.put('/preferences')
        .set('Authorization', `Bearer ${token}`)
        .send({ preferences: ['movies', 42] });
    t.equal(response.status, 400);
    t.end();
});

tap.test('PUT /preferences rejects an unsupported language', async (t) => {
    const response = await server.put('/preferences')
        .set('Authorization', `Bearer ${token}`)
        .send({ preferences: ['movies'], language: 'xx' });
    t.equal(response.status, 400);
    t.end();
});

tap.test('Check PUT /preferences', async (t) => {
    const response = await server.get('/preferences').set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200);
    t.same(response.body.preferences, ['movies', 'comics', 'games']);
    t.equal(response.body.language, 'en');
    t.end();
});

tap.test('News without preferences defaults to a general news query', async (t) => {
    const originalGet = axios.get;
    let requestedQuery;
    axios.get = async (url) => {
        requestedQuery = new URL(url).searchParams.get('q');
        return { data: { status: 'ok', totalResults: 0, articles: [] } };
    };

    try {
        await newsService.getNews({ preferences: [] });
        t.equal(requestedQuery, 'news');
    } finally {
        axios.get = originalGet;
    }
    t.end();
});

tap.test('News maps categories and language to provider filters and cache keys', async (t) => {
    const originalGet = axios.get;
    const requests = [];
    axios.get = async (url) => {
        const parsedUrl = new URL(url);
        requests.push(parsedUrl);
        if (parsedUrl.pathname.endsWith('/sources')) {
            return { data: { status: 'ok', sources: [{ id: 'example-source' }] } };
        }
        return { data: { status: 'ok', totalResults: 0, articles: [] } };
    };

    const query = {
        preferences: ['movies', 'games'],
        language: 'en',
        from: '2026-01-02',
        sortBy: 'relevancy',
    };
    try {
        cache.clear();
        await newsService.getNews(query);
        await newsService.getNews(query);
        await newsService.getNews({ ...query, language: 'fr' });
        await newsService.getNews({ ...query, preferences: ['business'] });

        t.equal(requests.length, 6);
        t.equal(requests[0].searchParams.get('category'), 'entertainment');
        t.equal(requests[0].searchParams.get('language'), 'en');
        t.equal(requests[1].searchParams.get('sources'), 'example-source');
        t.equal(requests[1].searchParams.get('language'), 'en');
        t.equal(requests[2].searchParams.get('language'), 'fr');
        t.equal(requests[4].searchParams.get('category'), 'business');
    } finally {
        axios.get = originalGet;
        cache.clear();
    }
    t.end();
});

// News tests

tap.test('GET /news', async (t) => {
    const response = await server.get('/news').set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200);
    t.hasOwnProp(response.body, 'news');
    t.end();
});

tap.test('GET /news without token', async (t) => {
    const response = await server.get('/news');
    t.equal(response.status, 401);
    t.end();
});



tap.teardown(() => {
    process.exit(0);
});
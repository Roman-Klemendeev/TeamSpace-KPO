import request from 'supertest';
import { app, resetDemoData } from '../../src/backend/src/app';

beforeEach(() => {
  resetDemoData();
});

describe('TeamSpace prototype API', () => {
  it('returns a healthy status', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('publishes the OpenAPI document', async () => {
    const response = await request(app).get('/api/openapi.json');
    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe('3.0.3');
    expect(response.body.paths['/api/posts']).toBeDefined();
    expect(response.body.paths['/api/groups']).toBeDefined();
  });

  it('serves the Swagger UI page', async () => {
    const response = await request(app).get('/api/docs/');
    expect(response.status).toBe(200);
    expect(response.text).toContain('swagger-ui');
  });

  it('returns the demo posts list', async () => {
    const response = await request(app).get('/api/posts');
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0].id).toBe('post-1');
  });

  it('creates a post and rejects too-short content', async () => {
    const invalid = await request(app).post('/api/posts').send({ text: '  ' });
    expect(invalid.status).toBe(400);

    const created = await request(app).post('/api/posts').send({ text: 'Новая запись команды' });
    expect(created.status).toBe(201);
    expect(created.body.text).toBe('Новая запись команды');
    expect(created.body.author).toBe('Вы');
  });

  it('toggles a like for an existing post', async () => {
    const response = await request(app).post('/api/posts/post-1/like');
    expect(response.status).toBe(200);
    expect(response.body.likedByMe).toBe(true);
    expect(response.body.likesCount).toBe(13);
  });

  it('returns not found when liking a missing post', async () => {
    const response = await request(app).post('/api/posts/missing/like');
    expect(response.status).toBe(404);
  });

  it('lists groups and allows joining a group', async () => {
    const before = await request(app).get('/api/groups');
    expect(before.status).toBe(200);
    expect(before.body).toHaveLength(3);

    const joined = await request(app).post('/api/groups/group-3/join');
    expect(joined.status).toBe(200);
    expect(joined.body.joined).toBe(true);
    expect(joined.body.membersCount).toBe(17);
  });

  it('returns not found for a missing group', async () => {
    const response = await request(app).post('/api/groups/missing/join');
    expect(response.status).toBe(404);
  });

  it('rejects a post longer than 500 characters', async () => {
    const response = await request(app)
      .post('/api/posts')
      .send({ text: 'x'.repeat(501) });
    expect(response.status).toBe(400);
  });

  it('allows removing a like and restores the original counter', async () => {
    const first = await request(app).post('/api/posts/post-1/like');
    expect(first.status).toBe(200);
    expect(first.body.likedByMe).toBe(true);
    expect(first.body.likesCount).toBe(13);

    const second = await request(app).post('/api/posts/post-1/like');
    expect(second.status).toBe(200);
    expect(second.body.likedByMe).toBe(false);
    expect(second.body.likesCount).toBe(12);
  });

  it('allows leaving a group after joining it', async () => {
    const joined = await request(app).post('/api/groups/group-3/join');
    expect(joined.status).toBe(200);
    expect(joined.body.joined).toBe(true);
    expect(joined.body.membersCount).toBe(17);

    const left = await request(app).post('/api/groups/group-3/join');
    expect(left.status).toBe(200);
    expect(left.body.joined).toBe(false);
    expect(left.body.membersCount).toBe(16);
  });
});

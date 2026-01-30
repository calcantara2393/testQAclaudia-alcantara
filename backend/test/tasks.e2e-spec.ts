/**
 * E2E tests para la API de Tasks (Jest + Supertest)
 * - Suite completa (obligatorias + opcionales) en un único archivo.
 * - Cada test crea una app Nest limpia en memoria para aislamiento.
 */

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import supertest from 'supertest';
import { AppModule } from '../src/app.module';

const basePath = '/api/tasks';
const NON_EXISTENT_ID = Number.MAX_SAFE_INTEGER;

describe('Tasks API (e2e) - full suite', () => {
  let app: INestApplication | undefined;

  const setupApp = async (): Promise<INestApplication> => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const a = moduleRef.createNestApplication();
    a.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await a.init();
    return a;
  };

  afterEach(async () => {
    if (app) {
      await app.close();
      app = undefined;
    }
  });

  // -------------------------
  // Pruebas obligatorias
  // -------------------------
  it('POST /api/tasks - crea tarea válida con descripción (201 + campos esperados)', async () => {
    app = await setupApp();

    const payload = { title: 'Tarea de prueba', description: 'Descripción de prueba' };

    const res = await supertest(app!.getHttpServer()).post(basePath).send(payload).expect(201);

    expect(res.body).toHaveProperty('id');
    expect(typeof res.body.id).toBe('number');
    expect(res.body.title).toBe(payload.title);
    expect(res.body.description).toBe(payload.description);
    expect(res.body.status).toBe('open');
    expect(typeof res.body.createdAt).toBe('string');
    expect(Number.isNaN(Date.parse(res.body.createdAt))).toBe(false);
  });

  it('POST /api/tasks - título menor a 3 caracteres => 400 Bad Request', async () => {
    app = await setupApp();

    const payload = { title: 'ab' };
    const res = await supertest(app!.getHttpServer()).post(basePath).send(payload).expect(400);

    expect(res.body).toHaveProperty('statusCode', 400);
    expect(Array.isArray(res.body.message)).toBe(true);
    expect(res.body.message.length).toBeGreaterThan(0);
  });

  // -------------------------
  // Pruebas opcionales
  // -------------------------
  it('GET /api/tasks => lista vacía (200, array)', async () => {
    app = await setupApp();

    const res = await supertest(app!.getHttpServer()).get(basePath).expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  it('POST /api/tasks sin description => description por defecto ""', async () => {
    app = await setupApp();

    const payload = { title: 'Tarea sin desc' };
    const res = await supertest(app!.getHttpServer()).post(basePath).send(payload).expect(201);

    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe(payload.title);
    expect(typeof res.body.description).toBe('string');
    expect(res.body.description).toBe('');
    expect(res.body.status).toBe('open');
  });

  it('POST /api/tasks sin título => 400 Bad Request', async () => {
    app = await setupApp();

    await supertest(app!.getHttpServer()).post(basePath).send({}).expect(400);
  });

  it('GET /api/tasks/:id => 200 para existente y 404 para inexistente', async () => {
    app = await setupApp();

    const created = (await supertest(app!.getHttpServer()).post(basePath).send({ title: 'T1' })).body;
    const id = created.id;

    const getRes = await supertest(app!.getHttpServer()).get(`${basePath}/${id}`).expect(200);
    expect(getRes.body.id).toBe(id);
    expect(getRes.body.title).toBe('T1');

    await supertest(app!.getHttpServer()).get(`${basePath}/${NON_EXISTENT_ID}`).expect(404);
  });

  it('GET /api/tasks?status=open => filtra por estado válido', async () => {
    app = await setupApp();

    const a1 = (await supertest(app!.getHttpServer()).post(basePath).send({ title: 'A' })).body;
    const a2 = (await supertest(app!.getHttpServer()).post(basePath).send({ title: 'B' })).body;
    await supertest(app!.getHttpServer()).patch(`${basePath}/${a2.id}`).send({ status: 'in_progress' }).expect(200);

    const res = await supertest(app!.getHttpServer()).get(`${basePath}?status=open`).expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((t: any) => t.id === a1.id)).toBe(true);
    expect(res.body.some((t: any) => t.id === a2.id)).toBe(false);
  });

  it('GET /api/tasks?status=invalid => 400 Bad Request', async () => {
    app = await setupApp();

    await supertest(app!.getHttpServer()).get(`${basePath}?status=invalid`).expect(400);
  });

  it('PATCH /api/tasks/:id actualizar estado válido => 200', async () => {
    app = await setupApp();

    const created = (await supertest(app!.getHttpServer()).post(basePath).send({ title: 'ToPatch' })).body;
    const res = await supertest(app!.getHttpServer()).patch(`${basePath}/${created.id}`).send({ status: 'done' }).expect(200);
    expect(res.body.status).toBe('done');
  });

  it('PATCH /api/tasks/:id con estado inválido => 400', async () => {
    app = await setupApp();

    const created = (await supertest(app!.getHttpServer()).post(basePath).send({ title: 'BadPatch' })).body;
    await supertest(app!.getHttpServer()).patch(`${basePath}/${created.id}`).send({ status: 'foo' }).expect(400);
  });

  it('PATCH /api/tasks/:id inexistente => 404', async () => {
    app = await setupApp();

    await supertest(app!.getHttpServer()).patch(`${basePath}/${NON_EXISTENT_ID}`).send({ status: 'done' }).expect(404);
  });

  it('DELETE /api/tasks/:id elimina existente => 200 y luego GET retorna 404', async () => {
    app = await setupApp();

    const created = (await supertest(app!.getHttpServer()).post(basePath).send({ title: 'ToDelete' })).body;
    await supertest(app!.getHttpServer()).delete(`${basePath}/${created.id}`).expect(200);
    await supertest(app!.getHttpServer()).get(`${basePath}/${created.id}`).expect(404);
  });

  it('DELETE /api/tasks/:id inexistente => 404', async () => {
    app = await setupApp();

    await supertest(app!.getHttpServer()).delete(`${basePath}/${NON_EXISTENT_ID}`).expect(404);
  });
});

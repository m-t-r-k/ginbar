import { handleRequest, memoryStore } from './api';

const PIN = '4711';
const setup = () => {
  const env = { store: memoryStore(), pin: PIN };
  const call = (method, path, { body, pin } = {}) =>
    handleRequest(
      new Request(`http://test${path}`, {
        method,
        headers: { 'content-type': 'application/json', ...(pin ? { 'x-barkeeper-pin': pin } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    );
  return { call };
};

describe('bar state', () => {
  it('is closed when nothing was ever stored', async () => {
    const { call } = setup();
    const res = await call('GET', '/api/bar');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ open: false });
  });

  it('can be opened and closed by the operator', async () => {
    const { call } = setup();
    expect((await call('PUT', '/api/bar', { body: { open: true }, pin: PIN })).status).toBe(200);
    expect(await (await call('GET', '/api/bar')).json()).toEqual({ open: true });
    await call('PUT', '/api/bar', { body: { open: false }, pin: PIN });
    expect(await (await call('GET', '/api/bar')).json()).toEqual({ open: false });
  });

  it('cannot be changed without the right PIN', async () => {
    const { call } = setup();
    expect((await call('PUT', '/api/bar', { body: { open: true } })).status).toBe(401);
    expect((await call('PUT', '/api/bar', { body: { open: true }, pin: '0000' })).status).toBe(401);
    expect(await (await call('GET', '/api/bar')).json()).toEqual({ open: false });
  });
});

describe('PIN check', () => {
  it('accepts the right PIN and rejects a wrong or missing one', async () => {
    const { call } = setup();
    expect((await call('GET', '/api/barkeeper', { pin: PIN })).status).toBe(204);
    expect((await call('GET', '/api/barkeeper', { pin: '1234' })).status).toBe(401);
    expect((await call('GET', '/api/barkeeper')).status).toBe(401);
  });

  it('rejects every PIN when none is configured', async () => {
    const res = await handleRequest(
      new Request('http://test/api/barkeeper', { headers: { 'x-barkeeper-pin': '' } }),
      { store: memoryStore(), pin: undefined },
    );
    expect(res.status).toBe(401);
  });
});

it('answers unknown routes with 404', async () => {
  const { call } = setup();
  expect((await call('GET', '/api/nope')).status).toBe(404);
});

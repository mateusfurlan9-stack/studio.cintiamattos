import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import worker, { paymentDeadline, paymentExpired } from '../worker/index.js';

function fixture() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('../drizzle/0000_agenda.sql', import.meta.url), 'utf8'));
  const db = {
    async batch(statements) {
      sql.exec('BEGIN');
      try {
        const results = await Promise.all(statements.map(statement => statement.run()));
        sql.exec('COMMIT');
        return results;
      } catch (error) {
        sql.exec('ROLLBACK');
        throw error;
      }
    },
    prepare(query) {
      const statement = sql.prepare(query);
      const bind = (...args) => ({
        bind,
        first: async () => statement.get(...args),
        all: async () => ({ results: statement.all(...args) }),
        run: async () => ({ meta: statement.run(...args) }),
      });
      return bind();
    },
  };
  const origin = 'https://cintia.example';
  const env = { DB: db, ADMIN_BOOTSTRAP_EMAIL: 'owner@example.test' };
  function fetch(path, method = 'GET', body, admin = false) {
    const headers = { Origin: origin, 'Content-Type': 'application/json' };
    if (admin) {
      headers['oai-authenticated-user-id'] = 'test-owner';
      headers['oai-authenticated-user-email'] = 'owner@example.test';
    }
    return worker.fetch(new Request(origin + path, { method, headers, body: JSON.stringify(body) }), env);
  }
  return { sql, fetch };
}

const thursday = '2099-01-01';
const friday = '2099-01-02';
const monday = '2099-01-05';

test('service combinations fit the daily closing time and date-specific openings', async () => {
  const { fetch } = fixture();
  const availability = async (day, services = 'profilaxia') => {
    const response = await fetch('/api/availability?date=' + day + '&services=' + services);
    return (await response.json()).days[0].slots;
  };
  assert.equal((await availability(thursday)).at(-1), '17:00');
  const saturday = await availability('2099-01-03');
  assert.equal(saturday.at(-1), '18:00');
  assert.equal((await availability(friday)).at(-1), '17:00');
  assert.equal((await availability(monday)).at(-1), '17:00');
  assert.deepEqual(await availability('2099-01-04'), []);
  assert.equal((await fetch('/api/admin/opening','PUT',{date:monday,start:600,end:780},true)).status, 200);
  assert.deepEqual(await availability(monday,'profilaxia,manicure'), ['10:00']);
  assert.equal((await fetch('/api/admin/entries','POST',{date:monday,start:0,end:1440,kind:'block',note:'Folga',client:''},true)).status, 201);
  assert.deepEqual(await availability(monday), []);
});

test('Pix setup, overlaps, payment confirmation, expiration, and client blocking', async () => {
  const { fetch, sql } = fixture();
  const booking = (phone = '11912345678') => ({
    requestId: crypto.randomUUID(), date: thursday, time: '16:00', services: ['profilaxia'], name: 'Pessoa Teste', phone,
  });
  assert.equal((await fetch('/api/bookings','POST',booking())).status,503);
  assert.equal((await fetch('/api/admin/pix','PUT',{pix:'teste@example.test'},true)).status,200);
  const pending = booking();
  const response = await fetch('/api/bookings','POST',pending);
  assert.equal(response.status,201);
  assert.equal((await response.json()).pix,'teste@example.test');
  assert.equal((await fetch('/api/bookings','POST',pending)).status,200);
  assert.equal((await fetch('/api/bookings','POST',booking('11923456789'))).status,409);
  assert.equal((await fetch('/api/admin/entries')).status,403);
  sql.prepare('UPDATE schedule_entries SET created_at=? WHERE id=?').run(new Date(Date.now()-2*3600000-1000).toISOString(),pending.requestId);
  const next = booking();
  assert.equal((await fetch('/api/bookings','POST',next)).status,201);
  assert.equal(sql.prepare('SELECT status FROM schedule_entries WHERE id=?').get(pending.requestId).status,'expired');
  assert.equal((await fetch('/api/admin/entries/'+next.requestId,'PATCH',{action:'confirm'},true)).status,200);
  assert.equal(sql.prepare('SELECT amount FROM payments').get().amount,5000);
  assert.equal((await fetch('/api/admin/entries/'+next.requestId,'PATCH',{action:'confirm'},true)).status,200);
  assert.equal(sql.prepare('SELECT COUNT(*) AS count FROM payments').get().count,1);
  assert.equal((await fetch('/api/admin/customers/5511912345678','PATCH',{blocked:true},true)).status,200);
  assert.equal((await fetch('/api/bookings','POST',{...booking(),time:'10:00'})).status,403);
  assert.equal((await fetch('/api/admin/revenue?from=2099-01-01&to=2099-01-31','GET',undefined,true)).status,200);
});

test('missing durations become bookable only after admin configuration', async () => {
  const { fetch } = fixture();
  const url = '/api/availability?date=' + thursday + '&service=alongamento';
  assert.equal((await fetch(url)).status,400);
  assert.equal((await fetch('/api/admin/durations','PUT',{durations:{alongamento:45}},true)).status,200);
  assert.equal((await fetch(url)).status,200);
  assert.equal((await (await fetch('/api/config')).json()).durations.alongamento,45);
});

test('pending reservations expire at two hours', () => {
  const created = '2026-11-21T12:00:00.000Z';
  const row = {kind:'appointment', status:'pending', created_at:created};
  assert.equal(paymentDeadline(row),'2026-11-21T14:00:00.000Z');
  assert.equal(paymentExpired(row,Date.parse('2026-11-21T13:59:59.999Z')),false);
  assert.equal(paymentExpired(row,Date.parse('2026-11-21T14:00:00.000Z')),true);
});

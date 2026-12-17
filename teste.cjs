const test = require('node:test');
const assert = require('node:assert/strict');
const resumir = require('./motor.js');

test('Ignora campos de texto arbitrários e nunca copia URLs ou corpos', () => {
  const segredo = 'marcador-sintetico';
  const registro = { request:{url:segredo}, response:{headers:[segredo],content:{mimeType:segredo,text:segredo}} };
  const dados = resumir({log:{entries:[registro]}});
  assert.equal(JSON.stringify(dados).includes(segredo),false);
  assert.equal(dados.tipos[0].tipo,'Outros');
  assert.equal(dados.geral.p95Ms,null);
});
test('Calcula mediana e P95 com tempos ausentes', () => {
  const entries = [20,-1,10,30,100].map(time => ({time,response:{status:500}}));
  const {geral} = resumir({log:{entries}});
  assert.equal(geral.medianaMs,25);
  assert.equal(geral.p95Ms,100);
  assert.equal(geral.erros,5);
});
test('Rejeita entrada vazia', () => assert.throws(() => resumir({log:{entries:[]}})));

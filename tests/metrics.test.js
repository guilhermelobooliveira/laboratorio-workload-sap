'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRow, weightedAverage, summarize, rankByExecutions, classifyResponse } = require('../src/metrics.js');

const row = (overrides = {}) => ({ environment: 'LAB-PRD', transaction: 'TX-A', category: 'Demo', executions: 10, avgResponseMs: 100, dbMs: 30, cpuMs: 20, waitMs: 30, loadMs: 20, ...overrides });

test('média ponderada usa quantidade de execuções, não média simples', () => {
  assert.equal(weightedAverage([row({ executions: 100, avgResponseMs: 100 }), row({ executions: 10, avgResponseMs: 1000 })]), 20000 / 110);
  assert.notEqual(weightedAverage([row({ executions: 100, avgResponseMs: 100 }), row({ executions: 10, avgResponseMs: 1000 })]), 550);
});

test('sem linhas ou sem execuções positivas: média indisponível (null)', () => {
  assert.equal(weightedAverage([]), null);
  assert.equal(weightedAverage([row({ executions: 0, avgResponseMs: 900 })]), null);
  assert.equal(summarize([row({ executions: 0 })]).weightedAvgMs, null);
});

test('linha com zero execuções não distorce a média', () => {
  assert.equal(weightedAverage([row({ executions: 0, avgResponseMs: 9000 }), row({ executions: 2, avgResponseMs: 250 })]), 250);
});

test('validação aceita zero, mas rejeita execuções negativas, fracionárias ou não seguras', () => {
  assert.equal(validateRow(row({ executions: 0 })).valid, true);
  for (const value of [-1, 1.2, Number.MAX_SAFE_INTEGER + 1, NaN, Infinity, '3']) {
    assert.equal(validateRow(row({ executions: value })).valid, false, `valor rejeitado: ${String(value)}`);
  }
});

test('validação rejeita tempos ausentes, negativos ou não finitos', () => {
  assert.equal(validateRow(row({ avgResponseMs: -0.1 })).valid, false);
  assert.equal(validateRow(row({ dbMs: Infinity })).valid, false);
  const incomplete = row(); delete incomplete.waitMs;
  assert.equal(validateRow(incomplete).valid, false);
  assert.equal(validateRow(null).valid, false);
});

test('resumo ignora amostras inválidas e preserva contagem total de linhas válidas', () => {
  const result = summarize([row({ executions: 4, avgResponseMs: 50 }), row({ executions: -2 })]);
  assert.equal(result.sampleCount, 1);
  assert.equal(result.totalExecutions, 4);
  assert.equal(result.weightedAvgMs, 50);
});

test('ranking agrega por transação e ordena volume com desempate determinístico', () => {
  const result = rankByExecutions([
    row({ transaction: 'Z-TX', executions: 3, avgResponseMs: 20 }),
    row({ transaction: 'A-TX', executions: 5, avgResponseMs: 40 }),
    row({ transaction: 'Z-TX', executions: 4, avgResponseMs: 30 })
  ]);
  assert.deepEqual(result.map(item => [item.transaction, item.executions]), [['Z-TX', 7], ['A-TX', 5]]);
  assert.equal(result[0].weightedAvgMs, (3 * 20 + 4 * 30) / 7);
  const tied = rankByExecutions([row({ transaction: 'Z', executions: 1 }), row({ transaction: 'A', executions: 1 })]);
  assert.deepEqual(tied.map(item => item.transaction), ['A', 'Z']);
});

test('classificação tem limites explícitos e inclusivos', () => {
  assert.equal(classifyResponse(-1), 'indisponível');
  assert.equal(classifyResponse(NaN), 'indisponível');
  assert.equal(classifyResponse(799.99), 'na faixa ilustrativa');
  assert.equal(classifyResponse(800), 'elevado (limiar didático)');
  assert.equal(classifyResponse(1499.99), 'elevado (limiar didático)');
  assert.equal(classifyResponse(1500), 'alto (limiar didático)');
  assert.equal(classifyResponse(10, { elevated: 10, high: 20 }), 'elevado (limiar didático)');
});

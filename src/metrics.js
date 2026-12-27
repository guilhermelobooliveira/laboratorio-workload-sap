(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.WorkloadMetrics = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const REQUIRED = ['environment', 'transaction', 'category', 'executions', 'avgResponseMs', 'dbMs', 'cpuMs', 'waitMs', 'loadMs'];

  function validateRow(row) {
    if (!row || typeof row !== 'object') return { valid: false, reason: 'Amostra inválida.' };
    for (const field of REQUIRED) {
      if (!(field in row)) return { valid: false, reason: `Campo ausente: ${field}.` };
    }
    if (typeof row.environment !== 'string' || !row.environment.trim() || typeof row.transaction !== 'string' || !row.transaction.trim()) {
      return { valid: false, reason: 'Ambiente e transação devem ser textos preenchidos.' };
    }
    if (typeof row.category !== 'string' || !row.category.trim()) return { valid: false, reason: 'Categoria deve ser um texto preenchido.' };
    if (!Number.isSafeInteger(row.executions) || row.executions < 0) return { valid: false, reason: 'Execuções devem ser um inteiro seguro maior ou igual a zero.' };
    for (const field of ['avgResponseMs', 'dbMs', 'cpuMs', 'waitMs', 'loadMs']) {
      if (!Number.isFinite(row[field]) || row[field] < 0) return { valid: false, reason: `${field} deve ser finito e maior ou igual a zero.` };
    }
    if (row.executions > 0 && !Number.isFinite(row.avgResponseMs)) return { valid: false, reason: 'Média de resposta inválida.' };
    return { valid: true, reason: null };
  }

  function weightedAverage(rows) {
    const valid = rows.filter(row => validateRow(row).valid && row.executions > 0);
    const totalExecutions = valid.reduce((sum, row) => sum + row.executions, 0);
    if (totalExecutions === 0) return null;
    const weightedSum = valid.reduce((sum, row) => sum + row.avgResponseMs * row.executions, 0);
    return weightedSum / totalExecutions;
  }

  function summarize(rows) {
    const validRows = rows.filter(row => validateRow(row).valid);
    const totalExecutions = validRows.reduce((sum, row) => sum + row.executions, 0);
    return {
      sampleCount: validRows.length,
      totalExecutions,
      weightedAvgMs: weightedAverage(validRows),
      responseMixMs: ['dbMs', 'cpuMs', 'waitMs', 'loadMs'].reduce((mix, key) => {
        const weighted = validRows.filter(row => row.executions > 0);
        mix[key] = totalExecutions === 0
          ? null
          : weighted.reduce((sum, row) => sum + row[key] * row.executions, 0) / totalExecutions;
        return mix;
      }, {})
    };
  }

  function rankByExecutions(rows) {
    const groups = new Map();
    rows.filter(row => validateRow(row).valid).forEach(row => {
      const current = groups.get(row.transaction) || { transaction: row.transaction, category: row.category, executions: 0, rows: [] };
      current.executions += row.executions;
      current.rows.push(row);
      groups.set(row.transaction, current);
    });
    return [...groups.values()].map(group => ({
      ...group,
      weightedAvgMs: weightedAverage(group.rows)
    })).sort((a, b) => b.executions - a.executions || a.transaction.localeCompare(b.transaction));
  }

  function classifyResponse(avgMs, thresholds = { elevated: 800, high: 1500 }) {
    if (!Number.isFinite(avgMs) || avgMs < 0) return 'indisponível';
    if (avgMs >= thresholds.high) return 'alto (limiar didático)';
    if (avgMs >= thresholds.elevated) return 'elevado (limiar didático)';
    return 'na faixa ilustrativa';
  }

  return { validateRow, weightedAverage, summarize, rankByExecutions, classifyResponse };
});

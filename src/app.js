'use strict';

// Dataset fabricado para a demonstração; nenhum dado de cliente/sistema real.
const SAMPLE_ROWS = [
  { day: '01 jun', environment: 'LAB-PRD', transaction: 'ZBILL_RUN', category: 'Processamento', executions: 5200, avgResponseMs: 310, dbMs: 118, cpuMs: 82, waitMs: 65, loadMs: 45 },
  { day: '02 jun', environment: 'LAB-PRD', transaction: 'ZBILL_RUN', category: 'Processamento', executions: 4950, avgResponseMs: 345, dbMs: 139, cpuMs: 88, waitMs: 71, loadMs: 47 },
  { day: '03 jun', environment: 'LAB-PRD', transaction: 'ZBILL_RUN', category: 'Processamento', executions: 5700, avgResponseMs: 392, dbMs: 165, cpuMs: 93, waitMs: 81, loadMs: 53 },
  { day: '01 jun', environment: 'LAB-PRD', transaction: 'VA01', category: 'Comercial', executions: 3200, avgResponseMs: 640, dbMs: 190, cpuMs: 120, waitMs: 240, loadMs: 90 },
  { day: '02 jun', environment: 'LAB-PRD', transaction: 'VA01', category: 'Comercial', executions: 3500, avgResponseMs: 720, dbMs: 204, cpuMs: 134, waitMs: 281, loadMs: 101 },
  { day: '03 jun', environment: 'LAB-QAS', transaction: 'VA01', category: 'Comercial', executions: 900, avgResponseMs: 810, dbMs: 244, cpuMs: 148, waitMs: 310, loadMs: 108 },
  { day: '01 jun', environment: 'LAB-PRD', transaction: 'ME23N', category: 'Compras', executions: 2600, avgResponseMs: 480, dbMs: 188, cpuMs: 76, waitMs: 141, loadMs: 75 },
  { day: '02 jun', environment: 'LAB-PRD', transaction: 'ME23N', category: 'Compras', executions: 2800, avgResponseMs: 520, dbMs: 209, cpuMs: 83, waitMs: 149, loadMs: 79 },
  { day: '03 jun', environment: 'LAB-PRD', transaction: 'ME23N', category: 'Compras', executions: 2700, avgResponseMs: 560, dbMs: 226, cpuMs: 91, waitMs: 158, loadMs: 85 },
  { day: '01 jun', environment: 'LAB-PRD', transaction: 'ZREP_STOCK', category: 'Relatórios', executions: 340, avgResponseMs: 1820, dbMs: 660, cpuMs: 410, waitMs: 490, loadMs: 260 },
  { day: '02 jun', environment: 'LAB-PRD', transaction: 'ZREP_STOCK', category: 'Relatórios', executions: 390, avgResponseMs: 2140, dbMs: 790, cpuMs: 460, waitMs: 590, loadMs: 300 },
  { day: '03 jun', environment: 'LAB-QAS', transaction: 'ZREP_STOCK', category: 'Relatórios', executions: 80, avgResponseMs: 2650, dbMs: 970, cpuMs: 540, waitMs: 760, loadMs: 380 },
  { day: '01 jun', environment: 'LAB-PRD', transaction: 'SM37', category: 'Administração', executions: 1200, avgResponseMs: 205, dbMs: 52, cpuMs: 58, waitMs: 62, loadMs: 33 },
  { day: '02 jun', environment: 'LAB-PRD', transaction: 'SM37', category: 'Administração', executions: 1350, avgResponseMs: 225, dbMs: 58, cpuMs: 61, waitMs: 68, loadMs: 38 },
  { day: '03 jun', environment: 'LAB-QAS', transaction: 'ST22', category: 'Administração', executions: 180, avgResponseMs: 1190, dbMs: 240, cpuMs: 205, waitMs: 495, loadMs: 250 },
  { day: '03 jun', environment: 'LAB-PRD', transaction: 'ZBILL_RUN', category: 'Processamento', executions: 0, avgResponseMs: 0, dbMs: 0, cpuMs: 0, waitMs: 0, loadMs: 0 }
];

const $ = selector => document.querySelector(selector);
const integer = new Intl.NumberFormat('pt-BR');
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

function getFilteredRows() {
  const env = $('#environment-filter').value;
  const query = $('#query-filter').value.trim().toLocaleLowerCase('pt-BR');
  return SAMPLE_ROWS.filter(row => (env === 'all' || row.environment === env) &&
    (!query || `${row.transaction} ${row.category} ${row.environment}`.toLocaleLowerCase('pt-BR').includes(query)));
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function renderHypothesis(summary) {
  const mix = summary.responseMixMs;
  if (summary.totalExecutions === 0 || mix.dbMs === null) {
    $('#hypothesis-copy').textContent = 'Sem execuções no recorte. Amplie os filtros antes de formular hipóteses.';
    return;
  }
  const components = [['DB', mix.dbMs], ['CPU', mix.cpuMs], ['Espera', mix.waitMs], ['Carga', mix.loadMs]].sort((a, b) => b[1] - a[1]);
  const [lead, second] = components;
  const pct = Math.round(lead[1] / components.reduce((sum, item) => sum + item[1], 0) * 100);
  const prompts = {
    DB: 'A parcela DB parece relativamente maior neste recorte. Hipótese: vale segmentar por operação e validar consultas/atividade de banco, sem presumir causa.',
    CPU: 'A parcela CPU parece relativamente maior neste recorte. Hipótese: compare horários, volume e processos concorrentes; isso, isoladamente, não prova saturação.',
    Espera: 'A parcela de espera parece relativamente maior neste recorte. Hipótese: investigue o tipo e a duração de esperas no contexto, sem inferir bloqueio ou causa só por esta amostra.',
    Carga: 'A parcela de carga parece relativamente maior neste recorte. Hipótese: confira o contexto de processamento e o perfil da operação; não é um diagnóstico.'
  };
  $('#hypothesis-copy').textContent = `${prompts[lead[0]]} Em seguida aparece ${second[0]} (${oneDecimal.format(second[1])} ms); ${lead[0]} representa cerca de ${pct}% da soma ilustrativa dos componentes.`;
}

function render() {
  const rows = getFilteredRows();
  const summary = WorkloadMetrics.summarize(rows);
  $('#kpi-executions').textContent = integer.format(summary.totalExecutions);
  $('#kpi-average').textContent = summary.weightedAvgMs === null ? '—' : `${decimal.format(summary.weightedAvgMs)} ms`;
  $('#kpi-samples').textContent = integer.format(summary.sampleCount);
  const ranked = WorkloadMetrics.rankByExecutions(rows).slice(0, 5);
  $('#top-transaction').textContent = ranked[0]?.transaction || '—';
  $('#top-transaction-sub').textContent = ranked[0] ? `${integer.format(ranked[0].executions)} execuções` : 'Sem amostras';
  $('#filtered-count').textContent = `${integer.format(rows.length)} amostras no recorte`;

  const max = ranked[0]?.executions || 1;
  $('#ranking-chart').innerHTML = ranked.length ? ranked.map((item, index) => `
    <div class="rank-row">
      <div class="rank-name"><span class="rank-number">${index + 1}</span><span><strong>${esc(item.transaction)}</strong><small>${esc(item.category)}</small></span></div>
      <div class="rank-bar-wrap" aria-label="${esc(item.transaction)}: ${integer.format(item.executions)} execuções"><span class="rank-bar" style="width:${Math.max(2, item.executions / max * 100)}%"></span></div>
      <strong class="rank-total">${integer.format(item.executions)}</strong>
    </div>`).join('') : '<p class="empty-state">Nenhuma amostra corresponde aos filtros.</p>';

  $('#sample-body').innerHTML = rows.length ? rows.map(row => {
    const status = row.executions === 0 ? 'indisponível (sem execuções)' : WorkloadMetrics.classifyResponse(row.avgResponseMs);
    const cls = status.startsWith('alto') ? 'status-high' : status.startsWith('elevado') ? 'status-mid' : status.startsWith('indisponível') ? 'status-na' : 'status-low';
    const response = row.executions === 0 ? '—' : `${decimal.format(row.avgResponseMs)} ms`;
    return `<tr><td>${esc(row.day)}</td><td><span class="env-tag">${esc(row.environment)}</span></td><td><strong>${esc(row.transaction)}</strong></td><td>${esc(row.category)}</td><td class="number">${integer.format(row.executions)}</td><td class="number">${response}</td><td><span class="status ${cls}">${esc(status)}</span></td></tr>`;
  }).join('') : '<tr><td colspan="7" class="empty-state">Nenhuma amostra corresponde aos filtros.</td></tr>';
  renderHypothesis(summary);
}

$('#environment-filter').addEventListener('change', render);
$('#query-filter').addEventListener('input', render);
$('#reset-filters').addEventListener('click', () => {
  $('#environment-filter').value = 'all';
  $('#query-filter').value = '';
  render();
  $('#environment-filter').focus();
});
render();

# Laboratório de workload SAP — ST03N conceitual

**Projeto demonstrativo offline** para explorar métricas fictícias de workload em um dashboard local. A experiência é conceitualmente inspirada em perguntas que ferramentas de análise de workload, como a ST03N, ajudam a investigar; não reproduz a ferramenta, seus cálculos internos nem a interface oficial SAP.

> **Demonstração, não experiência profissional adicional.** Este laboratório foi criado como projeto de portfólio com auxílio de inteligência artificial. Não representa cliente, sistema, medição, incidente ou resultado real de trabalho. Os nomes de ambientes e todas as linhas exibidas são sintéticos.

## Executar

Não usa servidor, dependências, API, conexão SAP ou internet. Abra `index.html` diretamente em um navegador moderno. Filtros, ranking e métricas são calculados localmente no navegador. O código e os testes ficam disponíveis neste repositório.

## O que demonstra

- Filtro local por ambiente e busca por transação/categoria.
- KPI de execuções e média ponderada de resposta.
- Ranking por volume de execuções e lista de amostras classificadas.
- Breakdown ilustrativo de resposta (DB, CPU, espera e carga).
- Hipóteses de investigação separadas de diagnóstico comprovado.
- Explicações, limites, acessibilidade por teclado e layout responsivo.
- Testes automatizados de fórmula, validação e casos-limite.

## Fórmula principal

Para cada linha `i`, `avgResponseMs` é a média observada naquela amostra e `executions` é a quantidade de execuções. A média consolidada é ponderada pelas execuções:

`Σ(avgResponseMsᵢ × executionsᵢ) / Σ(executionsᵢ)`

Exemplo: 100 execuções a 100 ms e 10 execuções a 1.000 ms resultam em `(100×100 + 10×1.000) / 110 = 181,82 ms`, e não na média simples de 550 ms. Linhas com zero execuções não influenciam a média; valores inválidos são rejeitados. Quando não há execuções positivas, o resultado é `null` (não zero).

Os componentes DB/CPU/espera/carga são aproximações sintéticas por amostra, não são garantidos como parcelas aditivas ou equivalentes a definições de campos SAP. Limiares de apresentação são parâmetros didáticos configuráveis no código, não SLAs ou recomendações oficiais SAP.

## Testes

Requer Node.js 18 ou superior (sem pacotes adicionais):

```bash
node --test
```

## Estrutura

- `index.html` — interface acessível e offline.
- `src/metrics.js` — funções de cálculo puras compartilhadas pelo app e testes.
- `src/app.js` — dataset fictício e comportamento do dashboard.
- `tests/metrics.test.js` — testes com `node:test`.
- `SUMMARY.en.md` — resumo em inglês.

## Limitações e uso responsável

- Nenhum dado é importado, enviado, salvo ou consultado externamente.
- Não usa SAP, RFC, banco de dados, telemetria, autenticação ou serviços de terceiros.
- Os dados são fabricados para a demonstração e não refletem experiência profissional, clientes ou ambientes reais.
- A média pode ocultar caudas e picos; não substitui percentis, distribuição temporal, análise de saturação, correlação ou validação de contexto.
- Uma associação entre tempo de resposta e componente não prova causa. As sugestões do painel são hipóteses para investigação, nunca diagnósticos.
- Não use as classificações e valores de exemplo para operação, decisão de capacidade, SLA ou comparação com um sistema real.
- Um modelo simplificado de agregação não afirma reproduzir fielmente a semântica de ST03N ou de qualquer release SAP.

## Licença

Nenhuma licença de código aberto foi declarada neste repositório.

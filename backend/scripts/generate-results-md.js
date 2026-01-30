const fs = require('fs');
const path = require('path');

function readJsonResults(resultsPath) {
  try {
    const raw = fs.readFileSync(resultsPath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

function stripAnsi(input) {
  return String(input).replace(/\x1B\[[0-9;]*m/g, '').trim();
}

function extractEndpoint(title) {
  const m = title.match(/^(GET|POST|PATCH|DELETE)\s+/);
  if (!m) return { method: 'UNKNOWN', path: title };
  const method = m[1];
  const after = title.slice(m[0].length);
  const apiIndex = after.indexOf('/api');
  let pathStr = '';
  if (apiIndex === -1) {
    pathStr = after.split(/\s|$/)[0];
  } else {
    const rest = after.slice(apiIndex);
    const markers = [' =>', ' -', '  '];
    let end = rest.length;
    markers.forEach((mk) => {
      const idx = rest.indexOf(mk);
      if (idx !== -1 && idx < end) end = idx;
    });
    pathStr = rest.slice(0, end).trim();
  }
  return { method, path: pathStr };
}

function summarizeByEndpoint(assertions) {
  const groups = new Map(); // key: `${method} ${path}`
  assertions.forEach((a) => {
    const { method, path } = extractEndpoint(a.title || '');
    const key = `${method} ${path}`;
    if (!groups.has(key)) {
      groups.set(key, { method, path, cases: [] });
    }
    const group = groups.get(key);
    const failMsg = Array.isArray(a.failureMessages) && a.failureMessages.length
      ? stripAnsi(a.failureMessages[0]).replace(/^Error:\s*/, '')
      : null;
    group.cases.push({ title: a.title, status: a.status, failureMessage: failMsg });
  });
  return Array.from(groups.values());
}

function buildMarkdown(data) {
  const lines = [];
  lines.push('# Backend E2E - Resultados');
  lines.push('');

  if (!data || !Array.isArray(data.testResults)) {
    lines.push('- Resultado: No se encontró results.json o está vacío.');
  } else {
    const allAssertions = data.testResults.flatMap(tr => tr.assertionResults || []);
    const total = allAssertions.length;
    const passed = allAssertions.filter(a => a.status === 'passed').length;
    const failed = allAssertions.filter(a => a.status === 'failed').length;

    lines.push(`- Total: ${total}`);
    lines.push(`- Pasados: ${passed}`);
    lines.push(`- Fallidos: ${failed}`);
    lines.push('');

    const groups = summarizeByEndpoint(allAssertions);
    if (groups.length) {
      lines.push('## Endpoints');
      groups.sort((a, b) => {
        const ka = `${a.method} ${a.path}`;
        const kb = `${b.method} ${b.path}`;
        return ka.localeCompare(kb);
      });
      groups.forEach((g) => {
        const hasFail = g.cases.some(c => c.status === 'failed');
        lines.push(`- ${g.method} ${g.path} → ${hasFail ? 'FALLÓ' : 'PASÓ'}`);
        g.cases.forEach((c) => {
          lines.push(`  - Caso: ${c.title} (${c.status.toUpperCase()})`);
          if (c.status === 'failed' && c.failureMessage) {
            lines.push(`    - Detalle: ${c.failureMessage}`);
          }
        });
      });
      lines.push('');
    }
  }

  const ts = new Date().toLocaleString();
  lines.push('---');
  lines.push(`Última ejecución: ${ts}`);

  return lines.join('\n');
}

(function main(){
  const resultsDir = path.join(__dirname, '..', 'test-results');
  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
  }
  const jsonPath = path.join(resultsDir, 'results.json');
  const mdPath = path.join(resultsDir, 'RESULT.md');

  const data = readJsonResults(jsonPath);
  const md = buildMarkdown(data);
  fs.writeFileSync(mdPath, md, 'utf8');
  console.log(`RESULT.md generado en: ${mdPath}`);
})();

(() => {
  const allowedAppOrigins = new Set([
    'https://jcardenete-cloud.github.io',
    'http://localhost:3002'
  ]);
  const requestSource = 'control-presencia-app';
  const responseSource = 'control-presencia-tragsanet-extension';

  const normalize = (value) => value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/\./g, '');

  const getDateKey = (value) => {
    const match = normalize(value).match(/^(\d{1,2})[-/]+([a-z]+)$/);
    return match ? `${Number(match[1])}-${match[2]}` : null;
  };

  const readPunchTimes = (date) => {
    const table = document.querySelector('#tabla_fichajes');
    if (!table) {
      throw new Error('No se encontró la tabla de fichajes de Tragsanet. Recarga Mis Fichajes e inténtalo otra vez.');
    }

    const [year, month, day] = date.split('-').map(Number);
    const monthName = new Date(year, month - 1, 1)
      .toLocaleDateString('es-ES', { month: 'short' });
    const targetDateKey = `${day}-${normalize(monthName)}`;
    const rows = Array.from(table.rows);
    let dateRowIndex = -1;
    let dateColumnIndex = -1;

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
      const cells = Array.from(rows[rowIndex].cells);
      const matchingCellIndex = cells.findIndex(cell => getDateKey(cell.innerText || cell.textContent || '') === targetDateKey);
      if (matchingCellIndex !== -1) {
        dateRowIndex = rowIndex;
        dateColumnIndex = matchingCellIndex;
        break;
      }
    }

    if (dateRowIndex === -1) {
      throw new Error('La fecha seleccionada no aparece en la semana visible de Tragsanet. Selecciona la semana correcta y vuelve a capturarla.');
    }

    const times = [];
    for (const row of rows.slice(dateRowIndex + 1)) {
      const rowText = row.innerText || row.textContent || '';
      if (/diario/i.test(rowText)) continue;

      const cell = row.cells[dateColumnIndex];
      if (!cell) continue;

      const cellText = cell.innerText || cell.textContent || '';
      const punches = cellText.match(/\b(?:[01]?\d|2[0-3]):[0-5]\d\b/g) || [];
      times.push(...punches);
    }

    return times;
  };

  window.addEventListener('message', (event) => {
    if (
      event.source !== window.parent ||
      !allowedAppOrigins.has(event.origin) ||
      event.data?.source !== requestSource ||
      event.data?.type !== 'CAPTURE_FICHAJES' ||
      typeof event.data.requestId !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(event.data.date)
    ) return;

    const response = {
      source: responseSource,
      type: 'CAPTURE_FICHAJES_RESULT',
      requestId: event.data.requestId,
      times: []
    };

    try {
      response.times = readPunchTimes(event.data.date);
    } catch (error) {
      response.error = error.message || 'No se pudieron leer los fichajes de Tragsanet.';
    }

    window.parent.postMessage(response, event.origin);
  });
})();

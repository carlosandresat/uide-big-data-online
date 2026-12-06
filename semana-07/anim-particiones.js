/* Animación · Particionamiento, poda de particiones y lectura columnar
   Tabla de 12 ventas con 5 columnas (60 celdas). Consulta: SUM(monto) WHERE region = 'Sierra'.
   1. Sin particionar ni formato columnar, el motor lee las 60 celdas.
   2. Particionamiento horizontal por lista de valores (region = Costa, Sierra, Amazonía): cada grupo de filas va a su
      carpeta (por ejemplo, ventas/region=Sierra/), como hacen Spark y Hive. La región queda en el nombre de la carpeta.
   3. Poda de particiones: el filtro por región permite saltarse las carpetas de Costa y Amazonía: se leen 5 filas de 12.
   4. Formato columnar (Parquet): dentro de la partición se lee solo la columna monto: 5 celdas de 60.
   5. Particionamiento vertical, para contrastar: separa columnas (no filas) en tablas distintas.
   La suma se calcula en el navegador con los mismos datos.
   En modo lectura se dibuja el paso 4. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const fig = document.getElementById('anim-particiones');
  if (!fig) return;
  const diapositiva = fig.closest('.diapositiva');

  function nodo(etiqueta, atributos, padre, texto) {
    const e = document.createElementNS(NS, etiqueta);
    for (const k in atributos) e.setAttribute(k, atributos[k]);
    if (texto !== undefined) e.textContent = texto;
    if (padre) padre.appendChild(e);
    return e;
  }

  const COLS = ['fecha', 'region', 'ciudad', 'cliente', 'monto'];
  const FILAS = [
    ['03-11', 'Costa', 'Guayaquil', 'C-08', 40], ['03-11', 'Sierra', 'Quito', 'C-02', 25], ['04-11', 'Amazonía', 'Tena', 'C-11', 18],
    ['04-11', 'Sierra', 'Loja', 'C-05', 32], ['05-11', 'Costa', 'Manta', 'C-01', 55], ['05-11', 'Sierra', 'Cuenca', 'C-07', 47],
    ['06-11', 'Amazonía', 'Puyo', 'C-03', 21], ['06-11', 'Costa', 'Machala', 'C-09', 30], ['07-11', 'Sierra', 'Quito', 'C-04', 60],
    ['07-11', 'Costa', 'Guayaquil', 'C-06', 12], ['08-11', 'Amazonía', 'Macas', 'C-10', 26], ['08-11', 'Sierra', 'Ambato', 'C-12', 15],
  ];
  const REGIONES = ['Costa', 'Sierra', 'Amazonía'];
  const sumaSierra = FILAS.filter((f) => f[1] === 'Sierra').reduce((a, f) => a + f[4], 0);
  const nSierra = FILAS.filter((f) => f[1] === 'Sierra').length;

  const svg = nodo('svg', { viewBox: '0 0 1000 480', role: 'img',
    'aria-label': `Una tabla de 12 ventas se particiona por región en tres carpetas. Para sumar los montos de la Sierra, la poda de particiones lee solo 5 filas y el formato columnar solo la columna monto: 5 celdas de 60. La suma es ${sumaSierra}.` });
  svg.style.cssText = 'width:100%;height:auto;max-height:calc(var(--u) * 64);display:block;font-family:var(--f-texto)';
  fig.prepend(svg);

  const estilo = {
    celda: 'fill:var(--superficie);stroke:var(--regla);stroke-width:1',
    leida: 'fill:var(--dorado);fill-opacity:.55;stroke:var(--regla);stroke-width:1',
    apagada: 'fill:var(--superficie);fill-opacity:.25;stroke:var(--regla);stroke-width:1',
    texto: 'fill:var(--tinta);font-family:var(--f-codigo);font-size:13px',
    textoApagado: 'fill:var(--tinta-suave);font-family:var(--f-codigo);font-size:13px;opacity:.45',
    cab: 'fill:var(--tinta-suave);font-size:14px;font-weight:700',
    carpeta: 'fill:none;stroke:var(--acento);stroke-width:3',
    rotuloCarpeta: 'fill:var(--acento);font-family:var(--f-codigo);font-size:14px;font-weight:700',
    nota: 'fill:var(--tinta);font-size:20px;font-weight:700',
  };

  const X0 = 190, ANCHOS = [70, 92, 104, 70, 66], ALTO = 22;
  const xs = ANCHOS.reduce((a, w, i) => (a.push(i ? a[i - 1] + ANCHOS[i - 1] : X0), a), []);
  COLS.forEach((c, i) => nodo('text', { x: xs[i] + 6, y: 36, style: estilo.cab }, svg, c));
  const consulta = nodo('text', { x: 20, y: 20, style: 'fill:var(--tinta);font-family:var(--f-codigo);font-size:15px;font-weight:700' }, svg, '');

  // Cada fila tiene una posición «sin particionar» y otra agrupada por región (con un hueco entre carpetas)
  const ordenRegion = REGIONES.flatMap((r) => FILAS.map((f, i) => [f, i]).filter(([f]) => f[1] === r).map(([, i]) => i));
  const filaG = FILAS.map((f, i) => {
    const g = nodo('g', {}, svg);
    g.style.transition = 'transform 700ms cubic-bezier(.45,.05,.3,1)';
    const celdas = f.map((v, k) => {
      const r = nodo('rect', { x: xs[k], y: 0, width: ANCHOS[k], height: ALTO, style: estilo.celda }, g);
      const t = nodo('text', { x: xs[k] + 6, y: 16, style: estilo.texto }, g, String(v));
      return { r, t };
    });
    return { g, celdas, region: f[1] };
  });
  const yPlano = (i) => 46 + i * (ALTO + 2);
  const yAgrupado = (i) => {
    const pos = ordenRegion.indexOf(i);
    const grupo = REGIONES.indexOf(FILAS[i][1]);
    return 46 + pos * (ALTO + 2) + grupo * 26;
  };

  // Carpetas (paso 2 en adelante)
  const carpetas = nodo('g', {}, svg);
  carpetas.style.transition = 'opacity 400ms ease';
  let acumulado = 0;
  REGIONES.forEach((r, gI) => {
    const n = FILAS.filter((f) => f[1] === r).length;
    const y0 = 46 + acumulado * (ALTO + 2) + gI * 26 - 4;
    nodo('rect', { x: X0 - 6, y: y0, width: ANCHOS.reduce((a, b) => a + b, 0) + 12, height: n * (ALTO + 2) + 6, rx: 6, style: estilo.carpeta }, carpetas);
    nodo('text', { x: X0 - 12, y: y0 + 16, 'text-anchor': 'end', style: estilo.rotuloCarpeta }, carpetas, `region=${r}/`);
    acumulado += n;
  });

  // Panel lateral: celdas leídas
  const panel = nodo('g', {}, svg);
  const nota = nodo('text', { x: 20, y: 440, style: estilo.nota }, svg, '');
  const nota2 = nodo('text', { x: 20, y: 468, style: 'fill:var(--tinta-suave);font-size:16px' }, svg, '');

  const TEXTOS = [
    ['12 ventas, 5 columnas: 60 celdas. Avanza para responder la consulta.', ''],
    ['Sin particiones ni formato columnar, el motor lee las 60 celdas para sumar la Sierra.', ''],
    ['Particionamiento horizontal por lista de regiones: cada región va a su carpeta.', 'Divide filas, no columnas. La región queda en el nombre de la carpeta.'],
    [`Poda de particiones: el filtro salta Costa y Amazonía. Se leen ${nSierra} filas de 12.`, 'Por eso se particiona por la columna con la que más se filtra.'],
    [`Formato columnar (Parquet): solo la columna monto. ${nSierra} celdas de 60. Suma = ${sumaSierra}.`, 'Las demás columnas ni se tocan: menos disco y menos red.'],
    ['Particionamiento vertical: separa columnas en tablas distintas (por ejemplo, datos de uso frecuente y datos pesados).', 'Horizontal: grupos de filas. Vertical: grupos de columnas.'],
  ];

  function dibujar(paso, lectura) {
    const p = lectura ? 4 : Math.max(0, Math.min(5, paso));
    consulta.textContent = p >= 1 ? `SELECT SUM(monto) FROM ventas WHERE region = 'Sierra'` : '';
    const agrupado = p >= 2 && p <= 4;
    filaG.forEach((f, i) => {
      f.g.style.transform = `translate(0px, ${agrupado ? yAgrupado(i) : yPlano(i)}px)`;
      f.celdas.forEach((c, k) => {
        let st = estilo.celda, tx = estilo.texto;
        if (p === 1) st = estilo.leida;
        if (p === 3) { const si = f.region === 'Sierra'; st = si ? estilo.leida : estilo.apagada; tx = si ? estilo.texto : estilo.textoApagado; }
        if (p === 4) {
          const si = f.region === 'Sierra';
          st = si && k === 4 ? estilo.leida : estilo.apagada;
          tx = si && k === 4 ? estilo.texto : estilo.textoApagado;
          if (k === 1) { st = estilo.apagada; tx = estilo.textoApagado; } // la región ya no se guarda en el archivo
        }
        if (p === 5) { st = k >= 3 ? estilo.leida : estilo.celda; }
        c.r.setAttribute('style', st);
        c.t.setAttribute('style', tx);
      });
    });
    carpetas.style.opacity = agrupado ? 1 : 0;
    panel.replaceChildren();
    const leidas = { 1: 60, 3: nSierra * 5, 4: nSierra };
    if (leidas[p] !== undefined) {
      nodo('text', { x: 740, y: 140, style: 'fill:var(--tinta-suave);font-size:17px' }, panel, 'celdas leídas');
      nodo('text', { x: 740, y: 196, style: 'fill:var(--acento);font-family:var(--f-codigo);font-size:52px;font-weight:700' }, panel, String(leidas[p]));
      nodo('text', { x: 740, y: 226, style: 'fill:var(--tinta-suave);font-size:17px' }, panel, 'de 60');
    }
    if (p === 5) {
      nodo('text', { x: 740, y: 140, style: 'fill:var(--tinta-suave);font-size:17px' }, panel, 'tabla A: fecha, region, ciudad');
      nodo('text', { x: 740, y: 166, style: 'fill:var(--tinta-suave);font-size:17px' }, panel, 'tabla B: cliente, monto');
      nodo('text', { x: 740, y: 192, style: 'fill:var(--tinta-suave);font-size:17px' }, panel, '(unidas por un identificador)');
    }
    nota.textContent = TEXTOS[p][0];
    nota2.textContent = TEXTOS[p][1];
  }

  diapositiva.addEventListener('paso', (e) => dibujar(e.detail.paso, e.detail.lectura));
  dibujar(0, false);
})();

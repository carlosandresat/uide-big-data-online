/* Animación · z-score frente a rango intercuartílico en datos sesgados
   40 montos de compra (USD), sesgados a la derecha. Valores verificados en Python con NumPy
   (desviación poblacional, ddof = 0; percentiles con interpolación lineal, la opción por defecto):
     media 63,82 · mediana 30,5 · desviación 109,17
     z-score, |z| > 3 → umbral superior 63,82 + 3 × 109,17 = 391,33 → marca 420 y 610
     Q1 = 20,75 · Q3 = 57 · IQR = 36,25 · límites Q1 − 1,5·IQR = −33,63 y Q3 + 1,5·IQR = 111,38 → marca 130, 420 y 610
     sin los dos extremos: media 40,08 y desviación 28,16 (los atípicos inflan la desviación y «se esconden» unos a otros)
   Eje con corte: de 0 a 150 USD ocupa 560 px; de 380 a 650 USD ocupa 200 px.
   Pasos: 1 los datos · 2 media frente a mediana · 3 banda de ±3 desviaciones · 4 la desviación inflada
          5 caja del IQR y sus límites · 6 comparación.
   En modo lectura se dibuja el estado final (paso 6). */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const fig = document.getElementById('anim-anomalias');
  if (!fig) return;
  const diapositiva = fig.closest('.diapositiva');

  function nodo(etiqueta, atributos, padre, texto) {
    const e = document.createElementNS(NS, etiqueta);
    for (const k in atributos) e.setAttribute(k, atributos[k]);
    if (texto !== undefined) e.textContent = texto;
    if (padre) padre.appendChild(e);
    return e;
  }

  const M = [12, 14, 15, 15, 16, 17, 18, 18, 19, 20, 21, 21, 22, 23, 24, 25, 26, 27, 28, 30,
    31, 33, 35, 37, 40, 42, 45, 48, 52, 56, 60, 65, 70, 78, 85, 95, 110, 130, 420, 610];
  const MEDIA = 63.82, MEDIANA = 30.5, DESV = 109.17, UMBRAL_Z = 391.33;
  const Q1 = 20.75, Q3 = 57, LIM_SUP = 111.375;
  const ATIP_Z = [420, 610], ATIP_IQR = [130, 420, 610];

  const svg = nodo('svg', { viewBox: '0 0 1000 470', role: 'img',
    'aria-label': '40 montos de compra sesgados a la derecha. Con el criterio de tres desviaciones solo se marcan 420 y 610, porque esos mismos valores inflan la desviación. Con el rango intercuartílico se marcan 130, 420 y 610.' });
  svg.style.cssText = 'width:100%;height:auto;max-height:calc(var(--u) * 62);display:block;font-family:var(--f-texto)';
  fig.prepend(svg);

  const X0 = 80, Y = 250;
  const x = (v) => (v <= 150 ? X0 + (v / 150) * 560 : X0 + 600 + ((Math.min(v, 650) - 380) / 270) * 200);
  const estilo = {
    eje: 'stroke:var(--tinta-suave);stroke-width:2',
    texto: 'fill:var(--tinta-suave);font-size:15px',
    punto: 'fill:var(--caja-diagrama);stroke:var(--fondo);stroke-width:1.5',
    atipico: 'fill:var(--guinda);stroke:var(--dorado);stroke-width:3',
    nota: 'fill:var(--tinta);font-size:20px;font-weight:700',
    etiqueta: 'fill:var(--tinta);font-family:var(--f-codigo);font-size:15px;font-weight:700',
  };

  // Eje con corte
  nodo('line', { x1: X0, y1: Y, x2: x(150), y2: Y, style: estilo.eje }, svg);
  nodo('line', { x1: x(380), y1: Y, x2: x(650), y2: Y, style: estilo.eje }, svg);
  nodo('path', { d: `M${x(150) + 8},${Y + 10} l8,-20 M${x(150) + 20},${Y + 10} l8,-20`, style: 'stroke:var(--tinta-suave);stroke-width:2' }, svg);
  [0, 25, 50, 75, 100, 125, 150, 400, 500, 600].forEach((v) => {
    nodo('line', { x1: x(v), y1: Y, x2: x(v), y2: Y + 6, style: estilo.eje }, svg);
    nodo('text', { x: x(v), y: Y + 24, 'text-anchor': 'middle', style: estilo.texto }, svg, String(v));
  });
  nodo('text', { x: X0, y: Y + 46, style: estilo.texto }, svg, 'monto de compra (USD) · eje cortado entre 150 y 380');

  // Puntos apilados en intervalos de 5 USD
  const pilas = {};
  const puntos = M.map((v) => {
    const clave = Math.floor(v / 5);
    pilas[clave] = (pilas[clave] || 0) + 1;
    const c = nodo('circle', { cx: x(v), cy: Y - 10 - (pilas[clave] - 1) * 16, r: 7, style: estilo.punto }, svg);
    c.dataset.v = v;
    return c;
  });

  const capas = [];
  const capa = (desde, hasta) => { const g = nodo('g', {}, svg); g.style.transition = 'opacity 400ms ease'; capas.push([g, desde, hasta === undefined ? 99 : hasta]); return g; };

  // Media y mediana
  const centro = capa(2);
  [[MEDIANA, 'mediana 30,5'], [MEDIA, 'media 63,8']].forEach(([v, t], i) => {
    nodo('line', { x1: x(v), y1: 70, x2: x(v), y2: Y, style: `stroke:${i ? 'var(--acento)' : 'var(--tinta)'};stroke-width:3;stroke-dasharray:7 5` }, centro);
    nodo('text', { x: x(v) + (i ? 6 : -6), y: 66 + i * 0, 'text-anchor': i ? 'start' : 'end', style: estilo.etiqueta }, centro, t);
  });
  // Banda z-score: media ± 3 desviaciones (el límite inferior queda fuera, en −263,7)
  const banda = capa(3, 4);
  nodo('rect', { x: X0, y: 90, width: x(UMBRAL_Z) - X0, height: Y - 90, style: 'fill:var(--dorado);fill-opacity:.12' }, banda);
  nodo('line', { x1: x(UMBRAL_Z), y1: 90, x2: x(UMBRAL_Z), y2: Y, style: 'stroke:var(--dorado);stroke-width:4' }, banda);
  nodo('text', { x: x(UMBRAL_Z) - 6, y: 108, 'text-anchor': 'end', style: estilo.etiqueta }, banda, 'media + 3·desv = 391,3');
  // Caja del IQR
  const caja = capa(5);
  nodo('rect', { x: x(Q1), y: 312, width: x(Q3) - x(Q1), height: 34, style: 'fill:var(--superficie);stroke:var(--acento);stroke-width:3' }, caja);
  nodo('line', { x1: x(MEDIANA), y1: 312, x2: x(MEDIANA), y2: 346, style: 'stroke:var(--acento);stroke-width:3' }, caja);
  nodo('line', { x1: x(0), y1: 329, x2: x(Q1), y2: 329, style: 'stroke:var(--acento);stroke-width:2' }, caja);
  nodo('line', { x1: x(Q3), y1: 329, x2: x(LIM_SUP), y2: 329, style: 'stroke:var(--acento);stroke-width:2' }, caja);
  nodo('line', { x1: x(LIM_SUP), y1: 90, x2: x(LIM_SUP), y2: 350, style: 'stroke:var(--acento);stroke-width:4' }, caja);
  nodo('text', { x: x(LIM_SUP) + 6, y: 108, style: estilo.etiqueta }, caja, 'Q3 + 1,5·IQR = 111,4');
  nodo('text', { x: x(Q3) + 10, y: 334, style: estilo.texto }, caja, 'Q1 = 20,75 · Q3 = 57 · IQR = 36,25');

  const nota = nodo('text', { x: 20, y: 412, style: estilo.nota }, svg, '');
  const nota2 = nodo('text', { x: 20, y: 442, style: 'fill:var(--tinta-suave);font-size:17px' }, svg, '');
  const TEXTOS = [
    ['40 montos de compra. Avanza para buscar anomalías.', ''],
    ['La mayoría está entre 12 y 60 USD; unos pocos son mucho mayores: datos sesgados a la derecha.', ''],
    ['La media (63,8) queda lejos de la mediana (30,5): los valores grandes la arrastran.', ''],
    ['z-score: anomalía si está a más de 3 desviaciones de la media. Solo marca 420 y 610.', 'El límite inferior (−263,7) ni siquiera aparece: no tiene sentido para montos.'],
    ['La desviación (109,2) la inflan los mismos extremos. Sin 420 y 610, sería 28,2.', 'Con ella, el umbral bajaría a unos 125 y 130 también saldría: los atípicos se esconden entre sí.'],
    ['IQR: anomalía si supera Q3 + 1,5·IQR = 111,4. Marca 130, 420 y 610.', 'Los percentiles casi no se mueven con los extremos: son robustos.'],
    ['En datos sesgados, prefiere percentiles o IQR; el z-score supone datos más o menos simétricos.', 'Y una anomalía estadística se revisa: puede ser un error o un cliente real que compra mucho.'],
  ];

  function dibujar(paso) {
    const p = Math.max(0, Math.min(6, paso));
    capas.forEach(([g, d, h]) => { g.style.opacity = p >= d && p <= h ? 1 : 0; });
    puntos.forEach((c) => {
      const v = Number(c.dataset.v);
      const marca = (p >= 3 && p <= 4 && ATIP_Z.includes(v)) || (p >= 5 && ATIP_IQR.includes(v));
      c.setAttribute('style', marca ? estilo.atipico : estilo.punto);
      c.setAttribute('r', marca ? 10 : 7);
    });
    nota.textContent = TEXTOS[p][0];
    nota2.textContent = TEXTOS[p][1];
  }

  diapositiva.addEventListener('paso', (e) => dibujar(e.detail.paso));
  dibujar(0);
})();

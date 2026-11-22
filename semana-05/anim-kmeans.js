/* Animación · K-Means paso a paso (k = 3)
   15 clientes: gasto mensual (USD) y visitas al mes. Centroides iniciales elegidos a propósito mal ubicados:
   (10, 2), (22, 4) y (92, 2). Iteraciones verificadas en Python con NumPy y con scikit-learn
   (KMeans(n_clusters=3, init=iniciales, n_init=1) → mismos centroides finales, inercia 388,4, 3 iteraciones).
     asignación 1 (con los iniciales): inercia 4865,0
     centroides tras la 1.ª actualización: (12,33; 3,67) · (39,17; 7,83) · (79,5; 5,0) → inercia 1210,0
     centroides tras la 2.ª actualización: (15,4; 3,6) · (50,6; 10,0) · (83,8; 4,0) → inercia 388,4
     la siguiente asignación ya no cambia: convergió.
   La inercia es la suma de las distancias al cuadrado de cada punto a su centroide.
   Pasos: 1 centroides iniciales · 2 asignar · 3 mover centroides · 4 reasignar · 5 mover · 6 reasignar: nada cambia · 7 resumen.
   En modo lectura se dibuja el estado final (paso 7). */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const fig = document.getElementById('anim-kmeans');
  if (!fig) return;
  const diapositiva = fig.closest('.diapositiva');

  function nodo(etiqueta, atributos, padre, texto) {
    const e = document.createElementNS(NS, etiqueta);
    for (const k in atributos) e.setAttribute(k, atributos[k]);
    if (texto !== undefined) e.textContent = texto;
    if (padre) padre.appendChild(e);
    return e;
  }

  const X = [[12, 2], [18, 3], [15, 5], [22, 4], [10, 4], [45, 9], [52, 11], [48, 12], [58, 10], [50, 8], [80, 3], [88, 5], [75, 4], [92, 2], [84, 6]];
  const CENTROIDES = [
    [[10, 2], [22, 4], [92, 2]],
    [[12.33, 3.67], [39.17, 7.83], [79.5, 5.0]],
    [[15.4, 3.6], [50.6, 10.0], [83.8, 4.0]],
  ];
  const ASIGNACION = [
    [0, 1, 0, 1, 0, 1, 1, 1, 2, 1, 2, 2, 2, 2, 2],
    [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2],
    [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2],
  ];
  const INERCIA = ['4865,0', '1210,0', '388,4'];
  // Estado de cada paso: qué centroides se dibujan y qué asignación (−1 = sin asignar)
  const PASOS = [
    { c: 0, a: -1 }, { c: 0, a: -1 }, { c: 0, a: 0 }, { c: 1, a: 0 }, { c: 1, a: 1 }, { c: 2, a: 1 }, { c: 2, a: 2 }, { c: 2, a: 2 },
  ];
  const TEXTOS = [
    ['15 clientes. Avanza para agrupar en k = 3.', ''],
    ['1. Se eligen 3 centroides iniciales (aquí, a propósito, dos muy juntos).', ''],
    ['2. Cada punto se asigna al centroide más cercano.', `Inercia con estos centroides: ${INERCIA[0]}.`],
    ['3. Cada centroide se mueve al promedio de sus puntos.', 'Las flechas muestran el desplazamiento.'],
    ['4. Se reasigna: varios puntos cambian de grupo.', `Inercia: ${INERCIA[1]}.`],
    ['5. Los centroides vuelven a moverse al promedio.', ''],
    ['6. Se reasigna y nada cambia: el algoritmo convergió.', `Inercia final: ${INERCIA[2]} (la misma que da scikit-learn).`],
    ['La inercia bajó de 4865 a 388,4 en 3 iteraciones.', 'Con otros centroides iniciales podría terminar en otra solución: por eso se repite varias veces (n_init).'],
  ];

  const svg = nodo('svg', { viewBox: '0 0 1000 470', role: 'img',
    'aria-label': 'K-Means con 15 clientes y k igual a 3: los centroides empiezan mal ubicados, se asignan los puntos al más cercano, los centroides se mueven al promedio y, tras tres iteraciones, la asignación ya no cambia. La inercia baja de 4865 a 388,4.' });
  svg.style.cssText = 'width:100%;height:auto;max-height:calc(var(--u) * 62);display:block;font-family:var(--f-texto)';
  fig.prepend(svg);

  const COLOR = ['var(--guinda)', 'var(--caja-diagrama)', 'var(--dorado)'];
  const estilo = {
    eje: 'stroke:var(--tinta-suave);stroke-width:2',
    rejilla: 'stroke:var(--regla);stroke-width:1',
    texto: 'fill:var(--tinta-suave);font-size:16px',
    flecha: 'stroke:var(--acento);stroke-width:3;fill:none',
    nota: 'fill:var(--tinta);font-size:20px;font-weight:700',
  };
  const defs = nodo('defs', {}, svg);
  const marca = nodo('marker', { id: 'punta-kmeans', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
  nodo('path', { d: 'M0,0 L10,5 L0,10 z', style: 'fill:var(--acento)' }, marca);

  const P = { x: 70, y: 20, w: 620, h: 320 };
  const px = (g) => P.x + (g / 100) * P.w;
  const py = (v) => P.y + P.h - (v / 14) * P.h;
  for (let g = 0; g <= 100; g += 20) {
    nodo('line', { x1: px(g), y1: P.y, x2: px(g), y2: P.y + P.h, style: estilo.rejilla }, svg);
    nodo('text', { x: px(g), y: P.y + P.h + 22, 'text-anchor': 'middle', style: estilo.texto }, svg, String(g));
  }
  for (let v = 0; v <= 14; v += 2) {
    nodo('line', { x1: P.x, y1: py(v), x2: P.x + P.w, y2: py(v), style: estilo.rejilla }, svg);
    nodo('text', { x: P.x - 10, y: py(v) + 5, 'text-anchor': 'end', style: estilo.texto }, svg, String(v));
  }
  nodo('line', { x1: P.x, y1: P.y + P.h, x2: P.x + P.w, y2: P.y + P.h, style: estilo.eje }, svg);
  nodo('line', { x1: P.x, y1: P.y, x2: P.x, y2: P.y + P.h, style: estilo.eje }, svg);
  nodo('text', { x: P.x + P.w / 2, y: P.y + P.h + 46, 'text-anchor': 'middle', style: estilo.texto }, svg, 'gasto mensual (USD)');
  nodo('text', { x: 20, y: P.y + P.h / 2, 'text-anchor': 'middle', transform: `rotate(-90 20 ${P.y + P.h / 2})`, style: estilo.texto }, svg, 'visitas al mes');

  const flechas = nodo('g', {}, svg);
  const puntos = X.map(([g, v]) => {
    const c = nodo('circle', { cx: px(g), cy: py(v), r: 10, style: 'fill:var(--superficie);stroke:var(--tinta-suave);stroke-width:2.5' }, svg);
    c.style.transition = 'fill 400ms ease, stroke 400ms ease';
    return c;
  });
  const cruces = [0, 1, 2].map((k) => {
    const g = nodo('g', {}, svg);
    g.style.transition = 'transform 700ms cubic-bezier(.45,.05,.3,1), opacity 400ms ease';
    nodo('rect', { x: -14, y: -14, width: 28, height: 28, rx: 4, transform: 'rotate(45)', style: `fill:${COLOR[k]};stroke:var(--fondo);stroke-width:3` }, g);
    return g;
  });

  // Panel lateral: coordenadas de los centroides
  const panel = nodo('g', {}, svg);
  const notas = [nodo('text', { x: 20, y: 420, style: estilo.nota }, svg, ''), nodo('text', { x: 20, y: 450, style: 'fill:var(--tinta-suave);font-size:18px' }, svg, '')];
  const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, '').replace('.', ','));

  function dibujar(paso) {
    const p = Math.max(0, Math.min(7, paso));
    const e = PASOS[p];
    const cs = CENTROIDES[e.c];
    cruces.forEach((g, k) => {
      g.style.opacity = p >= 1 ? 1 : 0;
      g.style.transform = `translate(${px(cs[k][0])}px, ${py(cs[k][1])}px)`;
    });
    puntos.forEach((c, i) => {
      if (e.a < 0) c.setAttribute('style', 'fill:var(--superficie);stroke:var(--tinta-suave);stroke-width:2.5');
      else c.setAttribute('style', `fill:${COLOR[ASIGNACION[e.a][i]]};stroke:var(--fondo);stroke-width:2;fill-opacity:.75`);
    });
    flechas.replaceChildren();
    if (p === 3 || p === 5) {
      const antes = CENTROIDES[e.c - 1];
      cs.forEach((c, k) => {
        if (Math.hypot(c[0] - antes[k][0], c[1] - antes[k][1]) > 0.5) {
          nodo('line', { x1: px(antes[k][0]), y1: py(antes[k][1]), x2: px(c[0]), y2: py(c[1]), style: estilo.flecha, 'marker-end': 'url(#punta-kmeans)' }, flechas);
        }
      });
    }
    panel.replaceChildren();
    if (p >= 1) {
      nodo('text', { x: 730, y: 40, style: 'fill:var(--tinta);font-size:18px;font-weight:700' }, panel, 'centroides');
      cs.forEach((c, k) => {
        nodo('rect', { x: 730, y: 58 + k * 44, width: 18, height: 18, rx: 3, style: `fill:${COLOR[k]}` }, panel);
        nodo('text', { x: 758, y: 73 + k * 44, style: 'fill:var(--tinta);font-family:var(--f-codigo);font-size:18px' }, panel, `(${fmt(c[0])}; ${fmt(c[1])})`);
      });
      if (e.a >= 0 && e.a === e.c) { // la inercia se muestra cuando la asignación corresponde a los centroides dibujados
        nodo('text', { x: 730, y: 220, style: 'fill:var(--tinta-suave);font-size:17px' }, panel, 'inercia');
        nodo('text', { x: 730, y: 252, style: 'fill:var(--acento);font-family:var(--f-codigo);font-size:26px;font-weight:700' }, panel, INERCIA[e.a]);
      }
    }
    notas[0].textContent = TEXTOS[p][0];
    notas[1].textContent = TEXTOS[p][1];
  }

  diapositiva.addEventListener('paso', (ev) => dibujar(ev.detail.paso));
  dibujar(0);
})();

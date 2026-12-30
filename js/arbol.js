/* Árbol clásico y abanico, en SVG */
const lapiz = document.createElement('canvas').getContext('2d');
const mide = (t, px, peso = 400) => { lapiz.font = `${peso} ${px}px Figtree, system-ui, sans-serif`; return lapiz.measureText(t).width; };
const ALTO = g => g < 0 ? 92 : g < 2 ? 148 : 96;
const MITAD_MAX = g => g < 0 ? 112 : g === 0 ? 236 : g === 1 ? 210 : 250;
const HUECO = 28, ENTRE = 104, SELLO = 26;

const lineasDe = p => [
  { t: p.nombre, c: 'nombre', px: 17, peso: 750 },
  { t: p.apellidos, c: 'apell', px: 15, peso: 450 },
  { t: anios(p), c: 'anios', px: 14, peso: 450 }
].filter(l => l.t);
const mitadMin = (p, g) => Math.max(g < 0 ? 100 : 124, ...(p ? lineasDe(p).map(l => mide(l.t, l.px, l.peso) + 26) : [0]));

function nodo(padre, madre, g) {
  if (!padre && !madre) return null;
  const a = P[padre] || null, b = P[madre] || null;
  const n = { a, b, g, sup: [a && nodo(a.padre, a.madre, g + 1), b && nodo(b.padre, b.madre, g + 1)] };
  n.media = Math.max(mitadMin(a, g), mitadMin(b, g));
  n.lado = n.sup.map(s => s ? s.ancho : n.media);
  n.ancho = Math.max(2 * n.media + HUECO, n.lado[0] + n.lado[1]);
  return n;
}
function coloca(n, x0, x1) {
  n.x = (x0 + x1) / 2;
  n.m = Math.max(n.media, Math.min(MITAD_MAX(n.g), (x1 - x0 - HUECO) / 2));
  const corte = n.g === 0 ? n.x : x0 + (x1 - x0) * n.lado[0] / (n.lado[0] + n.lado[1]);
  if (n.sup[0]) coloca(n.sup[0], x0, corte);
  if (n.sup[1]) coloca(n.sup[1], corte, x1);
}
const cadaNodo = (n, f) => { if (n) { f(n); n.sup.forEach(s => cadaNodo(s, f)); } };
const iniciales = p => p.sinNombre ? '?' : (p.nombre[0] + (p.apellidos[0] || ''));

function textos(p, cx, cy, circulo, ancho) {
  const ls = lineasDe(p), v = viva(p) ? ' vivo' : '';
  let y = cy, s = '';
  if (circulo) { s += `<circle class="aro" cx="${cx}" cy="${y + 20}" r="20"/><text class="inic${v}" x="${cx}" y="${y + 26}" text-anchor="middle" font-size="16" font-weight="700">${esc(iniciales(p))}</text>`; y += 44; }
  for (const l of ls) {
    const cabe = Math.min(1, (ancho - 14) / mide(l.t, l.px, l.peso));
    y += l.px + 4;
    s += `<text class="${l.c}${l.c === 'anios' ? '' : v}" x="${cx}" y="${y}" text-anchor="middle" font-size="${(l.px * cabe).toFixed(1)}">${esc(l.t)}</text>`;
  }
  return s;
}
function caja(p, x, y, w, h, g, lado) {
  const r = 18, izq = lado !== 'der' ? r : 0, der = lado !== 'izq' ? r : 0;
  const d = `M${x + izq} ${y}H${x + w - der}${der ? `a${r} ${r} 0 0 1 ${r} ${r}` : ''}V${y + h - der}${der ? `a${r} ${r} 0 0 1 -${r} ${r}` : ''}H${x + izq}${izq ? `a${r} ${r} 0 0 1 -${r} -${r}` : ''}V${y + izq}${izq ? `a${r} ${r} 0 0 1 ${r} -${r}` : ''}z`;
  const c = g < 2 && g >= 0, alto = (c ? 44 : 0) + lineasDe(p).reduce((s, l) => s + l.px + 4, 0);
  const top = y + (h - (g < 0 ? 0 : 14) - alto) / 2;
  return `<g class="mitad${dudosa(p) ? ' dudosa' : ''}${p.id === D.config.yo ? ' yo-mismo' : ''}" data-rama="${p.rama}" data-ficha="${p.id}" role="button" tabindex="0"><path class="caja" d="${d}"/>${textos(p, x + w / 2, top, c, w)}</g>`;
}
function sello(n, y) {
  const c = parejaDe(n.a && n.a.id, n.b && n.b.id);
  if (c && c.casados === false) return '';
  const a = c && anioDe(c.boda), t = !a ? '' : n.g < 2 ? `Casados ${c.boda.aprox ? 'hacia' : 'en'} ${a}` : `${c.boda.aprox ? 'h. ' : ''}${a}`;
  const w = 46 + (t ? mide(t, 13, 600) + 8 : 0), x = n.x - w / 2;
  return `<g class="sello" data-de="${n.g}"><rect x="${x}" y="${y - SELLO / 2}" width="${w}" height="${SELLO}" rx="13"/><circle cx="${x + 19}" cy="${y}" r="6"/><circle cx="${x + 27}" cy="${y}" r="6"/>${t ? `<text x="${x + 41}" y="${y + 4.5}">${t}</text>` : ''}</g>`;
}
const curva = (x1, y1, x2, y2) => { const k = (y2 - y1) * .55; return `M${x1.toFixed(1)} ${y1}C${x1.toFixed(1)} ${y1 + k} ${x2.toFixed(1)} ${y2 - k} ${x2.toFixed(1)} ${y2}`; };
const pildora = (t, x, y) => { const w = mide(t, 14, 600) + 28; return `<g class="fila"><rect x="${x - w / 2}" y="${y - 14}" width="${w}" height="28" rx="14"/><text x="${x}" y="${y + 5}" text-anchor="middle">${t}</text></g>`; };

function clasico(anchoVisible) {
  const { padre, madre, hermanos } = D.config, raiz = nodo(padre, madre, 0), margen = 14;
  const W = Math.max(anchoVisible, raiz.ancho + 2 * margen);
  coloca(raiz, margen, W - margen);
  let maxG = 0; cadaNodo(raiz, n => { maxG = Math.max(maxG, n.g); });
  // Si un «?» cae donde va el rótulo de la fila, el rótulo sube por encima
  const sube = []; cadaNodo(raiz, n => [[n.a, n.x - n.m / 2], [n.b, n.x + n.m / 2]].forEach(([p, cx], i) => { if (p && !n.sup[i] && Math.abs(cx - raiz.x) < mide(nombreGen(n.g), 14, 600) / 2 + 36) sube[n.g] = true; }));
  const Y = []; let y = sube[maxG] ? 94 : 62;
  for (let g = maxG; g >= -1; g--) { Y[g + 1] = y; y += ALTO(g) + ENTRE; }
  const yDe = g => Y[g + 1], H = yDe(-1) + ALTO(-1) + 48;
  let lineas = '', cajas = '', sellos = '', faltas = '', filas = '';
  cadaNodo(raiz, n => {
    const y0 = yDe(n.g), h = ALTO(n.g);
    [[n.a, n.x - n.m, 'izq'], [n.b, n.x, 'der']].forEach(([p, x, lado], i) => {
      if (!p) { cajas += `<g class="mitad dudosa" data-rama="${(n.a || n.b).rama}"><rect class="caja" x="${x}" y="${y0}" width="${n.m}" height="${h}" rx="16"/><text x="${x + n.m / 2}" y="${y0 + h / 2}" text-anchor="middle" font-size="17">?</text></g>`; return; }
      cajas += caja(p, x, y0, n.m, h, n.g, lado);
      const cx = x + n.m / 2, s = n.sup[i];
      if (s) {
        const mal = [s.a, s.b].filter(Boolean).every(dudosa);
        const rama = (s.a || s.b).rama;
        lineas += `<path class="linea${mal ? ' punteada' : ''}" data-rama="${n.g === 0 ? p.rama : rama}" data-hijo="${p.id}" pathLength="${mal ? '' : 1}" d="${curva(s.x, yDe(n.g + 1) + ALTO(n.g + 1), cx, y0)}"/>`.replace(' pathLength=""', '');
      } else faltas += `<g class="falta" data-rama="${p.rama}" data-plan="${p.id}" role="button" tabindex="0" aria-label="Faltan sus padres"><path d="M${cx} ${y0 - 20}V${y0 - 3}"/><circle cx="${cx}" cy="${y0 - 37}" r="15"/><text x="${cx}" y="${y0 - 31}" text-anchor="middle">?</text></g>`;
    });
    sellos += sello(n, y0 + h);
  });
  // De mis padres a nosotros bajan juntas las cuatro ramas
  const wh = Math.max(...hermanos.map(i => mitadMin(P[i], -1))), sep = 8, total = hermanos.length * wh + (hermanos.length - 1) * sep;
  const orden = ['pp', 'pm', 'mp', 'mm']; let xYo = W / 2;
  hermanos.forEach((id, i) => {
    const p = P[id], x = raiz.x - total / 2 + i * (wh + sep), cx = x + wh / 2; if (id === D.config.yo) xYo = cx;
    const rs = orden.filter((r, k) => k < 2 ? p.padre : p.madre), desde = p.padre && p.madre ? raiz.x : p.padre ? raiz.x - raiz.m / 2 : raiz.x + raiz.m / 2;
    rs.forEach((r, k) => { const o = (k - (rs.length - 1) / 2) * 4.5; lineas += `<path class="linea haz" pathLength="1" data-rama="${r}" data-hijo="${id}" d="${curva(desde + o, yDe(0) + ALTO(0), cx + o, yDe(-1))}"/>`; });
    cajas += caja(p, x, yDe(-1), wh, ALTO(-1), -1);
  });
  for (let g = 0; g <= maxG; g++) filas += pildora(nombreGen(g), raiz.x, yDe(g) - (sube[g] ? 72 : 37));
  filas += pildora('Mis hermanos y yo', raiz.x, yDe(-1) + ALTO(-1) + 26);
  return { html: `<svg class="animar" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" data-xyo="${xYo}">${lineas}${cajas}${sellos}${faltas}${filas}</svg>`, W };
}

function abanico(anchoVisible) {
  const gens = generaciones(), n = gens.length, W = Math.max(anchoVisible, 1000), R0 = 84;
  const grosor = Math.min(150, Math.max(104, ((W - 40) / 2 - R0) / n)), R = R0 + n * grosor, cx = W / 2, cy = R + 20;
  const pt = (r, a) => `${(cx - r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}`;
  let s = '', defs = '';
  gens.forEach((fila, g) => {
    const da = Math.PI / fila.length, r1 = R0 + g * grosor, r2 = r1 + grosor;
    fila.forEach((id, i) => {
      if (!id) return;
      const p = P[id], a1 = i * da, a2 = a1 + da, ls = lineasDe(p), v = viva(p) ? ' vivo' : '';
      let t = '';
      if (g < 4) ls.forEach((l, k) => {
        const alto = ls.length * 21, r = r2 - (grosor - alto) / 2 - 15 - k * 21, largo = r * da - 18, pid = `arco-${id}-${k}`;
        defs += `<path id="${pid}" d="M${pt(r, a1)}A${r} ${r} 0 0 1 ${pt(r, a2)}"/>`;
        const px = Math.min(l.px, l.px * largo / mide(l.t, l.px, l.peso));
        t += `<text class="${l.c}${l.c === 'anios' ? '' : v}" font-size="${px.toFixed(1)}" text-anchor="middle"><textPath href="#${pid}" startOffset="50%">${esc(l.t)}</textPath></text>`;
      }); else { // a partir de la quinta generación, los nombres van en vertical
        const am = (a1 + a2) / 2, grados = am * 180 / Math.PI, r = (r1 + r2) / 2, giro = grados > 90 ? grados - 180 : grados, todo = completo(p);
        const px = Math.min(14, 14 * (grosor - 14) / mide(todo, 14, 600), r * da * .8);
        t = `<text class="nombre${v}" font-size="${px.toFixed(1)}" text-anchor="middle" dominant-baseline="central" transform="translate(${pt(r, am)}) rotate(${giro.toFixed(1)})">${esc(todo)}</text>`;
      }
      s += `<g class="sector${dudosa(p) ? ' dudosa' : ''}" data-rama="${p.rama}" data-ficha="${id}" role="button" tabindex="0"><path class="area" d="M${pt(r1, a1)}A${r1} ${r1} 0 0 1 ${pt(r1, a2)}L${pt(r2, a2)}A${r2} ${r2} 0 0 0 ${pt(r2, a1)}z"/>${t}</g>`;
    });
  });
  const y = P[D.config.yo], v = viva(y) ? ' vivo' : '';
  s += `<g class="sector" data-rama="yo" data-ficha="${y.id}" role="button" tabindex="0"><path class="area" d="M${cx - R0 + 3} ${cy}A${R0 - 3} ${R0 - 3} 0 0 1 ${cx + R0 - 3} ${cy}z"/><text class="nombre${v}" x="${cx}" y="${cy - 32}" text-anchor="middle" font-size="18">${esc(y.nombre)}</text><text class="${v}" x="${cx}" y="${cy - 13}" text-anchor="middle" font-size="14">${esc(y.apellidos)}</text></g>`;
  return { html: `<svg width="${W}" height="${cy + 24}" viewBox="0 0 ${W} ${cy + 24}" data-xyo="${cx}"><defs>${defs}</defs>${s}</svg>`, W };
}

const Arbol = {
  vista: 'clasico', rama: null,
  pinta() {
    const l = $('#lienzo'), visible = l.clientWidth, { html, W } = (this.vista === 'clasico' ? clasico : abanico)(visible);
    l.innerHTML = html; this.anchoPintado = visible;
    const sobra = W > visible + 2;
    $('#aviso').hidden = !sobra; $('#ir-a-mi').hidden = !sobra;
    this.centra(false); this.resalta(this.rama); Ojo.svg();
  },
  centra(suave = true) { const l = $('#lienzo'), s = $('svg', l); l.scrollTo({ left: +s.dataset.xyo - l.clientWidth / 2, behavior: suave ? 'smooth' : 'instant' }); },
  resalta(rama) {
    this.rama = rama;
    $$('#lienzo [data-rama]').forEach(e => {
      let r = e.dataset.rama, id = e.dataset.ficha;
      // mis padres pertenecen a las dos ramas de sus padres
      const suyas = id === D.config.padre ? ['pp', 'pm'] : id === D.config.madre ? ['mp', 'mm'] : [r];
      e.classList.toggle('apagada', !!rama && r !== 'yo' && !suyas.includes(rama));
    });
    $$('#ramas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.rama === rama));
  }
};

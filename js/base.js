/* Utilidades compartidas */
const D = window.DATOS;
const P = Object.fromEntries(D.personas.map(p => [p.id, p]));
const L = Object.fromEntries(D.lugares.map(l => [l.id, l]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sinTildes = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const viva = p => p.vive !== false;                       // si no consta la muerte, se trata como viva
const completo = p => [p.nombre, p.apellidos].filter(Boolean).join(' ');
const anioDe = d => d && d.f ? +d.f.slice(0, 4) : null;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fecha(d) {
  if (!d) return '';
  if (d.txt) return d.txt;
  if (!d.f) return '';
  const [a, m, dia] = d.f.split('-');
  return d.aprox ? `hacia ${a}` : dia ? `${+dia} de ${MESES[m - 1]} de ${a}` : a;
}
function anios(p) {
  const n = anioDe(p.nac), m = anioDe(p.mue), h = d => d.aprox ? 'h. ' : '';
  if (n && m) return `${h(p.nac)}${n} – ${h(p.mue)}${m}`;
  return n ? `${h(p.nac)}${n}` : m ? `† ${h(p.mue)}${m}` : '';
}
const boton = (id, texto) => { const p = P[id]; if (!p) throw Error('Persona desconocida: ' + id); return `<button class="persona${viva(p) ? ' vivo' : ''}" data-ficha="${id}">${esc(texto || completo(p))}</button>`; };
// Pega la coma o el punto al nombre para que no salten solos a la línea siguiente
const PEGADO = /(<button class="persona(?:(?!<\/button>).)*<\/button>)([.,;:)]+)/g, JUNTO = '<span class="junto">$1$2</span>';
const conNombres = t => esc(t).replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (_, id, tx) => boton(id, tx)).replace(PEGADO, JUNTO);
const lista = xs => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (/^(i|hi(?!e))/i.test(sinTildes(xs.at(-1).replace(/<[^>]+>/g, ''))) ? ' e ' : ' y ') + xs.at(-1)).replace(PEGADO, JUNTO);

const hijosDe = id => D.personas.filter(p => p.padre === id || p.madre === id);
const hermanosDe = p => D.personas.filter(q => q !== p && ((p.padre && q.padre === p.padre) || (p.madre && q.madre === p.madre) || (p.hermanoDe || []).includes(q.id) || (q.hermanoDe || []).includes(p.id)));
const parejaDe = (a, b) => D.parejas.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
const parejasDe = id => D.parejas.filter(x => x.a === id || x.b === id).map(x => ({ ...x, otro: x.a === id ? x.b : x.a }));
const dudosa = p => p.estado === 'probable' || p.estado === 'sin';
const ESTADOS = { documento: 'confirmado por documento', familia: 'confirmado por la familia', probable: 'probable', sin: 'sin confirmar' };

/* Antepasados por generación: [[padre, madre], [abuelos]…] conservando la posición */
function generaciones() {
  const out = []; let fila = [D.config.padre, D.config.madre];
  while (fila.some(Boolean)) { out.push(fila); fila = fila.flatMap(id => id && P[id] ? [P[id].padre || null, P[id].madre || null] : [null, null]); }
  return out;
}
const NOMBRE_GEN = ['Padres', 'Abuelos', 'Bisabuelos', 'Tatarabuelos', 'Trastatarabuelos'];
const CARDINAL = ['', '', '', '', '', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Once', 'Doce', 'Trece', 'Catorce', 'Quince'];
const nombreGen = i => NOMBRE_GEN[i] || `${CARDINAL[i] || i + 1} generaciones atrás`;

/* Todos los momentos fechables, para el recorrido y los lugares */
function momentos() {
  const m = [];
  for (const p of D.personas) {
    if (p.esperada) continue;
    if (p.nac && (p.nac.f || p.nac.l)) m.push({ tipo: 'nac', d: p.nac, rama: p.rama, ids: [p.id] });
    if (p.mue && (p.mue.f || p.mue.l)) m.push({ tipo: 'mue', d: p.mue, rama: p.rama, ids: [p.id] });
  }
  for (const c of D.parejas) if (c.boda) m.push({ tipo: 'bod', d: c.boda, rama: P[c.a].rama, ids: [c.a, c.b] });
  return m.sort((a, b) => (a.d.f || '9').localeCompare(b.d.f || '9'));
}
const frase = (m, conLugar = true) => {
  const n = lista(m.ids.map(i => boton(i))), l = conLugar && m.d.l ? ` en ${L[m.d.l].nombre}` : '';
  return { nac: `Nace ${n}${l}.`, mue: `Muere ${n}${l}.`, bod: `Se casan ${n}${l}.` }[m.tipo];
};
const vacia = (id, titulo, texto) => { const s = $('#' + id); s.classList.add('vacia'); s.innerHTML = `<h2>${titulo}</h2><p>${texto}</p>`; };

/* Como conNombres, pero sin botones (para el buscador) */
const soloTexto = t => esc(t).replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (_, id, tx) => `<span class="${viva(P[id]) ? 'vivo' : ''}">${tx || esc(completo(P[id]))}</span>`);

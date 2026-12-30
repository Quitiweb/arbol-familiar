/* Una función por sección. Todas leen los datos de /datos */
const punto = r => `<i class="punto" data-rama="${r}"></i>`;
const filtroRamas = sel => `<div class="ramas filtros" role="group" aria-label="Filtrar por rama">${Object.entries(D.ramas).map(([k, r]) => `<button data-filtro="${k}" data-rama="${k}" aria-pressed="${sel === k}">${punto(k)}${r.nombre}</button>`).join('')}</div>`;
const CUANTOS = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte'];
const enLetra = n => CUANTOS[n] || String(n);
const mayus = s => s[0].toUpperCase() + s.slice(1);

const Secciones = {
  portada() {
    $('#titular').textContent = D.config.apellidos.join(' ');
    const n = D.personas.filter(p => !p.esperada).length, desde = Math.min(...momentos().map(m => anioDe(m.d)).filter(Boolean));
    $('#resumen').textContent = `Somos ${n} personas de ${enLetra(D.lugares.length)} pueblos y ciudades de Andalucía. La fecha más antigua que conocemos es ${momentos().some(m => anioDe(m.d) === desde && !m.d.aprox) ? '' : 'hacia '}${desde}.`;
    $('#ramas').innerHTML = Object.entries(D.ramas).map(([k, r]) => `<button data-rama="${k}" aria-pressed="false">${punto(k)}${r.nombre}</button>`).join('');
    const rama = (id, vistos = new Set()) => { if (vistos.has(id)) return ''; vistos.add(id); const h = hijosDe(id); return `<li>${P[id].sinNombre ? `<button class="persona" data-ficha="${id}">Falta el nombre</button>` : boton(id)}${parejasDe(id).filter(c => !vistos.has(c.otro)).map(c => { vistos.add(c.otro); return ' y ' + boton(c.otro); }).join('')}${h.length ? `<ul>${h.map(x => rama(x.id, vistos)).join('')}</ul>` : ''}</li>`; };
    $('#parientes').innerHTML = D.parientes.map(f => { const v = new Set(); return `<div class="familia" data-rama="${f.rama}"><h3>${punto(f.rama)}${esc(f.titulo)}</h3><ul>${f.raices.map(i => rama(i, v)).join('')}</ul></div>`; }).join('');
    const anillos = '<svg width="30" height="18"><circle cx="11" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="19" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
    const caja = d => `<svg width="34" height="20"><rect x="1" y="1" width="32" height="18" rx="6" ${d ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"' : 'fill="currentColor"'}/></svg>`;
    $('#leyenda').innerHTML = `<span>${caja(0)}Parentesco confirmado</span><span>${caja(1)}Probable o sin confirmar</span><span>${anillos}Pareja, con el año de la boda si se sabe</span><span><svg width="22" height="22"><circle cx="11" cy="11" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/><text x="11" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">?</text></svg>Faltan sus padres</span><span>«h.» quiere decir «hacia»</span>`;
  },
  anecdotas() {
    if (!D.historias.length) return vacia('anecdotas', 'Anécdotas', 'Todavía no hay ninguna.');
    $('#anecdotas').innerHTML = `<h2>Una zanja, dos bancos y un restaurante</h2><div class="columnas">${['Historias de película', 'Suerte, negocios y oficios', 'Casualidades'].map((t, i) => `<div><h3>${t}</h3>${D.historias.filter(h => h.columna === i).map(h => `<article class="historia"><h4>${punto(h.rama)}<span>${conNombres(h.titulo)}</span></h4><p>${conNombres(h.texto)}</p>${h.doc ? `<p><button class="persona" data-doc="${h.doc}">Ver el documento</button></p>` : ''}</article>`).join('')}</div>`).join('')}</div>`;
  },
  fotos() {
    if (!D.fotos.length) return vacia('fotos', 'Fotos', 'Todavía no hay fotos, vídeos ni audios de la familia.');
    $('#fotos').innerHTML = `<h2>Fotos</h2><div class="galeria">${D.fotos.map((f, i) => { const v = (f.personas || []).some(id => viva(P[id])) ? 'vivo' : ''; return `<div class="pieza"><button class="abrir" data-foto="${i}" aria-label="Ampliar">${f.tipo === 'foto' ? `<img class="${v}" src="${f.archivo}" alt="" loading="lazy">` : f.tipo === 'video' ? `<video class="${v}" src="${f.archivo}" preload="metadata" muted></video>` : '<div class="papel">Audio</div>'}</button><p>${lista((f.personas || []).map(x => boton(x)))}</p><p>${esc([f.anio, f.lugar && L[f.lugar].nombre].filter(Boolean).join(', '))}</p></div>`; }).join('')}</div>`;
  },
  documentos(filtro = null) {
    if (!D.documentos.length) return vacia('documentos', 'Documentos', 'Todavía no hay ningún documento incorporado.');
    const ds = D.documentos.filter(d => !filtro || d.rama === filtro).sort((a, b) => (a.anio || 9999) - (b.anio || 9999)); this.docs = ds; this.filtro = filtro;
    $('#documentos').innerHTML = `<h2>Documentos</h2>${filtroRamas(filtro)}<div class="galeria">${ds.map(d => `<div class="pieza doc"><button class="abrir" data-doc="${d.id}">${(d.paginas || []).length ? `<img src="${d.paginas[0]}" alt="" loading="lazy">` : `<div class="papel" data-rama="${d.rama}"><strong>${esc(d.titulo)}</strong><br>${esc(d.que)}</div>`}</button><p>${punto(d.rama)} <strong>${esc(d.anio || 'Sin año')}</strong> ${esc(d.titulo)}</p></div>`).join('') || '<p>No hay documentos de esta rama.</p>'}</div>`;
  },
  recorrido() {
    const ms = momentos().filter(m => m.d.f), ys = ms.map(m => anioDe(m.d)), min = Math.min(...ys), max = Math.max(...ys);
    const pueblos = D.lugares.filter(l => ms.some(m => m.d.l === l.id)).sort((a, b) => ys[ms.findIndex(m => m.d.l === a.id)] - ys[ms.findIndex(m => m.d.l === b.id)]);
    const sin = ms.filter(m => !m.d.l).length + momentos().filter(m => !m.d.f).length * 0, W = 1200, X0 = 130, alto = 40, x = a => X0 + (a - min) / (max - min) * (W - X0 - 24);
    const signo = (t, cx, cy) => t === 'nac' ? `<circle cx="${cx}" cy="${cy}" r="8" fill="var(--c)"/>` : t === 'bod' ? `<path d="M${cx} ${cy - 10}l10 10-10 10-10-10z" fill="var(--c)"/>` : `<circle cx="${cx}" cy="${cy}" r="7" fill="var(--gris)" stroke="var(--c)" stroke-width="3"/>`;
    const H = pueblos.length * alto + 34, uso = {};
    const marcas = ms.map((m, i) => { if (!m.d.l) return ''; const k = m.d.l + anioDe(m.d), d = uso[k] = (uso[k] ?? -1) + 1; return `<g class="marca" data-anio="${anioDe(m.d)}" data-ficha="${m.ids[0]}" data-rama="${m.rama}" role="button" tabindex="0" aria-label="${anioDe(m.d)}">${signo(m.tipo, x(anioDe(m.d)) + d * 14, pueblos.findIndex(l => l.id === m.d.l) * alto + 22)}</g>`; }).join('');
    const decadas = []; for (let a = Math.ceil(min / 20) * 20; a <= max; a += 20) decadas.push(a);
    const s = (t, n) => `<span><svg width="22" height="22">${signo(t, 11, 11)}</svg>${n}</span>`;
    $('#recorrido').innerHTML = `<h2>De los pueblos a Málaga</h2><div class="anio" id="anio" aria-live="off"></div><p class="suceso" id="suceso" aria-live="polite"></p>
      <div class="mandos"><button class="boton" id="play">Reproducir</button><input type="range" id="deslizador" min="${min}" max="${max}" value="${min}" aria-label="Año"></div>
      <div class="pistas"><svg viewBox="0 0 ${W} ${H}">${pueblos.map((l, i) => `<text x="0" y="${i * alto + 27}">${l.nombre}</text><path class="guia" d="M${X0} ${i * alto + 22}H${W}"/>`).join('')}${decadas.map(a => `<text x="${x(a)}" y="${H - 4}" text-anchor="middle" opacity=".7">${a}</text>`).join('')}<path class="cursor" id="cursor" d="M0 4V${H - 24}"/>${marcas}</svg></div>
      <div class="signos" data-rama="yo">${s('nac', 'Nacimiento')}${s('bod', 'Boda')}${s('mue', 'Muerte')}</div><p class="nota-mapa">${sin === 1 ? 'Un momento no tiene' : `${mayus(enLetra(sin))} momentos no tienen`} lugar conocido y no aparecen en las filas. Muchos años son aproximados.</p>`;
    const des = $('#deslizador'), conHechos = [...new Set(ys)]; let reloj = null;
    const pon = a => { des.value = a; $('#anio').textContent = a; const hoy = ms.filter(m => anioDe(m.d) === a); $('#suceso').innerHTML = hoy.length ? hoy.map(m => frase(m) + (m.d.aprox ? ' Año aproximado.' : '')).join(' ') : 'No conocemos nada de este año.'; $('#cursor').setAttribute('transform', `translate(${x(a)} 0)`); $$('#recorrido .marca').forEach(g => g.classList.toggle('futura', +g.dataset.anio > a)); };
    const para = () => { clearInterval(reloj); reloj = null; $('#play').textContent = 'Reproducir'; };
    des.addEventListener('input', () => { para(); pon(+des.value); });
    $('#play').addEventListener('click', () => { if (reloj) return para(); if (+des.value >= max) pon(min); $('#play').textContent = 'Parar'; reloj = setInterval(() => { const sig = conHechos.find(a => a > +des.value); if (!sig) return para(); pon(sig); }, 2200); });
    pon(min);
  },
  lugares() {
    const c = L[D.config.lugarPrincipal], rad = Math.PI / 180, km = l => { const a = Math.sin((l.lat - c.lat) * rad / 2) ** 2 + Math.cos(c.lat * rad) * Math.cos(l.lat * rad) * Math.sin((l.lon - c.lon) * rad / 2) ** 2; return 12742 * Math.asin(Math.sqrt(a)); };
    const otros = D.lugares.filter(l => l !== c).sort((a, b) => km(b) - km(a)), max = Math.max(...otros.map(km)), X = 320, Y = 385;
    const pos = l => { const dx = (l.lon - c.lon) * Math.cos(c.lat * rad), dy = l.lat - c.lat, h = Math.hypot(dx, dy), r = 46 + Math.sqrt(km(l) / max) * 285; return [X + dx / h * r, Y - dy / h * r]; };
    const svg = otros.map(l => { const [x, y] = pos(l), n = l.ramas.length, h = Math.hypot(x - X, y - Y), ux = -(y - Y) / h, uy = (x - X) / h, izq = l.lado === 'izq';
      return l.ramas.map((r, i) => { const o = (i - (n - 1) / 2) * 5; return `<line data-rama="${r}" x1="${X + ux * o}" y1="${Y + uy * o}" x2="${x + ux * o}" y2="${y + uy * o}"/>`; }).join('') + `<!--corte--><circle class="p" data-rama="${l.ramas[0]}" cx="${x}" cy="${y}" r="8"/><text x="${x + (izq ? -14 : 14)}" y="${y + 1 + (l.dy || 0)}" text-anchor="${izq ? 'end' : 'start'}">${l.nombre}<tspan class="km" x="${x + (izq ? -14 : 14)}" dy="17">${Math.round(km(l))} km</tspan></text>`; }).join('');
    const trozos = svg.split(/(?=<line)|<!--corte-->/), dibujo = trozos.filter(t => t.startsWith('<line')).join('') + trozos.filter(t => !t.startsWith('<line')).join('');
    const ms = momentos(), orden = [c, ...otros.sort((a, b) => km(a) - km(b))];
    $('#lugares').innerHTML = `<h2>${mayus(enLetra(D.lugares.length - 1))} pueblos alrededor de ${c.nombre}</h2><div class="mapa-y-lista"><div><svg class="mapa" viewBox="0 0 640 500" role="img" aria-label="Mapa esquemático de los pueblos de la familia">${dibujo}<circle cx="${X}" cy="${Y}" r="15" fill="var(--amarillo)"/><text x="${X}" y="${Y + 38}" text-anchor="middle" style="font-size:19px">${c.nombre}</text></svg><p class="nota-mapa">La dirección de cada pueblo es la real. Las distancias son en línea recta y el dibujo acerca los más lejanos.</p></div>
      <ul class="pueblos">${orden.map(l => `<li><h3>${l.ramas.map(punto).join('')}${l.nombre}</h3><p>${[conNombres(l.texto || ''), ...ms.filter(m => m.d.l === l.id).map(m => { const f = m.d.f ? ` <span>(${m.d.aprox ? 'hacia ' : ''}${anioDe(m.d)})</span>` : ''; return frase(m, false).replace(/\.$/, f + '.'); })].filter(Boolean).join(' ')}</p></li>`).join('')}</ul></div>
      <div class="album">${D.album.length ? `<div class="galeria">${D.album.map(a => `<figure class="pieza" style="margin:0"><img src="${a.archivo}" alt="${esc(L[a.lugar].nombre)}" loading="lazy"><figcaption><p><strong>${L[a.lugar].nombre}</strong><br>${esc(a.autor)}, ${esc(a.licencia)}</p></figcaption></figure>`).join('')}</div>` : '<p class="nota-mapa">Todavía no hay fotos de los pueblos.</p>'}</div>`;
  },
  apellidos() {
    /* El segundo apellido de alguien es el primero de su madre: así cada generación sale sola */
    const g = generaciones(), filas = [[...g[0].map(i => ({ a: P[i].apellidos.split(' ')[0], r: P[i].rama, id: i, de: 'primer' }))]];
    const ROT = ['Mis padres', 'Mis abuelas', 'Mis bisabuelas', 'Mis tatarabuelas'];
    g.forEach(f => { const x = f.map((id, i) => { const p = P[id], s = p && p.apellidos.split(' ')[1]; if (!s) return null; const k = Object.keys(D.ramas); return { a: s, r: f.length === 2 ? k[i * 2 + 1] : p.rama, id, de: 'segundo' }; }).filter(Boolean); if (x.length) filas.push(x); });
    const o = D.apellidoPrincipal;
    $('#apellidos').innerHTML = `<h2>Ruiz por los dos lados</h2>${filas.map((f, i) => `<div class="gen"><span>${ROT[i] || nombreGen(i)}</span><div>${f.map(x => `<button data-rama="${x.r}" data-ap="${x.id}" data-de="${x.de}" aria-expanded="false">${esc(x.a)}</button>`).join('')}<p class="quien" hidden></p></div></div>`).join('')}
      <div class="origen"><h3>${esc(o.titulo)}</h3><div><h4>Lo documentado</h4><p>${esc(o.documentado)}</p><p class="nota-mapa">Fuente: ${esc(o.fuente)}</p></div><div><h4>La leyenda</h4><p>${esc(o.leyenda)}</p></div></div>`;
    $$('#apellidos [data-ap]').forEach(b => b.addEventListener('click', () => { const q = $('.quien', b.parentNode), ya = b.getAttribute('aria-expanded') === 'true'; $$('button[data-ap]', b.parentNode).forEach(z => z.setAttribute('aria-expanded', 'false')); q.hidden = ya; b.setAttribute('aria-expanded', !ya); const p = P[b.dataset.ap]; q.innerHTML = b.dataset.de === 'primer' ? `Viene de ${boton(p.id)}.` : `Es el segundo apellido de ${boton(p.id)}: le llega por su madre${p.madre && !P[p.madre].sinNombre ? `, ${boton(p.madre)}` : ''}.`; }));
  },
  plan() {
    $('#plan').innerHTML = `<h2>Lo que falta por encontrar</h2><table class="tabla"><thead><tr><th>Antepasado</th><th>Qué falta</th><th>Dónde puede estar</th><th>Siguiente paso</th></tr></thead><tbody>${D.plan.map(x => `<tr id="plan-${x.persona}"><td>${punto(P[x.persona].rama)} ${P[x.persona].sinNombre ? `<button class="persona" data-ficha="${x.persona}">Bisabuela ${esc(P[x.persona].apellidos)}</button>` : boton(x.persona)}</td><td data-t="Falta">${conNombres(x.falta)}</td><td data-t="Dónde">${conNombres(x.donde)}</td><td data-t="Siguiente paso">${conNombres(x.paso)}</td></tr>`).join('')}</tbody></table>`;
  }
};

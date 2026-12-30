/* Ficha flotante de una persona */
const Ficha = {
  ancla: null,
  html(p) {
    const f = [], lug = d => d && d.l ? L[d.l].nombre : '';
    const dato = d => [fecha(d), lug(d)].filter(Boolean).join(', ');
    const fila = (t, v) => v && f.push(`<dt>${t}</dt><dd>${v}</dd>`);
    fila('Nació', esc(dato(p.nac)));
    if (p.origen) fila('Era de', esc(L[p.origen].nombre));
    if (p.vive === false) fila('Murió', esc(dato(p.mue)) || 'Fecha sin conocer');
    if (p.vive === null) fila('Vive', 'No consta. Se trata como persona viva.');
    if (p.residencia) fila(p.vive === false ? 'Vivió en' : 'Vive en', esc(p.residencia));
    const padres = [p.padre, p.madre].filter(Boolean);
    fila(padres.length === 1 ? (p.padre ? 'Padre' : 'Madre') : 'Padres', lista(padres.map(i => boton(i))));
    fila('Pareja', parejasDe(p.id).map(c => boton(c.otro) + (c.boda && dato(c.boda) ? `<br><small>Boda: ${esc(dato(c.boda))}</small>` : '')).join('<br>'));
    fila('Hijos', lista(hijosDe(p.id).map(h => boton(h.id))));
    fila('Hermanos', lista(hermanosDe(p).map(h => boton(h.id) + (dudosa(h) && !dudosa(p) ? ' (probable)' : ''))));
    fila('Oficio', esc(p.oficio));
    const docs = D.documentos.filter(d => (d.personas || []).includes(p.id));
    fila('Documentos', docs.map(d => `<button class="persona" data-doc="${d.id}">${esc(d.titulo)}</button>`).join('<br>'));
    const foto = D.fotos.find(x => x.retratoDe === p.id), pueblo = D.album.find(a => a.lugar === ((p.nac && p.nac.l) || p.origen));
    const cabeza = foto ? `<div class="cabeza foto"><img class="${viva(p) ? 'vivo' : ''}" src="${foto.archivo}" alt=""></div>`
      : pueblo ? `<div class="cabeza foto"><img src="${pueblo.archivo}" alt="${esc(L[pueblo.lugar].nombre)}"><small>${esc(L[pueblo.lugar].nombre)}. ${esc(pueblo.autor)}, ${esc(pueblo.licencia)}</small></div>`
      : `<div class="cabeza"><span class="${viva(p) ? 'vivo' : ''}">${esc(iniciales(p))}</span></div>`;
    return `<button class="cerrar" aria-label="Cerrar">×</button>${cabeza}<div class="cuerpo"><h2 class="${viva(p) ? 'vivo' : ''}">${esc(p.sinNombre ? completo({ ...p, nombre: 'Falta el nombre.' }) : completo(p))}${p.apodo ? ` (${esc(p.apodo)})` : ''}</h2>
      <p class="par">${conNombres(p.parentesco)}</p><dl>${f.join('')}</dl>${p.historia ? `<p class="hist">${conNombres(p.historia)}</p>` : ''}
      ${p.eseDia ? `<p class="dia"><strong>Ese día.</strong> ${esc(p.eseDia.texto)} Fuente: ${esc(p.eseDia.fuente)}.</p>` : ''}
      ${p.nota ? `<p class="nota">${conNombres(p.nota)}</p>` : ''}${this.estados(p)}</div>`;
  },
  /* Agrupa los datos que comparten estado y fuente para decirlos una sola vez */
  estados(p) {
    const e = p.estados || {}, fu = p.fuentes || {}, base = p.estado || 'familia', grupos = new Map();
    const datos = [['parentesco', 'Parentesco', 1], ['padres', 'Padres', e.padres], ['segundo', 'Segundo apellido', e.segundo], ['nac', 'Nacimiento', p.nac], ['origen', 'Origen', p.origen], ['mue', 'Muerte', p.mue], ['oficio', 'Oficio', p.oficio], ['residencia', 'Residencia', p.residencia], ['historia', 'Historia', p.historia]].filter(d => d[2]);
    for (const [k, t] of datos) { const c = `${e[k] || base}|${fu[k] || p.fuente || D.config.fuentePorDefecto}`; grupos.set(c, [...(grupos.get(c) || []), t]); }
    const fuentes = new Set([...grupos.keys()].map(c => c.split('|')[1])), una = fuentes.size === 1;
    const l = [...grupos].map(([c, ts]) => { const [es, fte] = c.split('|'); const n = lista(ts.map((t, i) => i ? t.toLowerCase() : t)); return `${grupos.size === 1 ? 'Todo' : n}: ${ESTADOS[es]}.${una ? '' : ` Fuente: ${esc(fte)}.`}`; });
    const nombreFuente = f => f === D.config.fuentePorDefecto ? f.replace('Rafael Ruiz Romero', boton(D.config.yo)) : esc(f);
    return `<p class="estado">${l.join('<br>')}${una ? `<br>Fuente: ${nombreFuente([...fuentes][0])}.` : ''}</p>`;
  },
  abre(id, ancla) {
    const c = $('#ficha'), p = P[id]; if (!p) return;
    const r = (ancla && ancla.isConnected && !c.contains(ancla) ? ancla.getBoundingClientRect() : this.rect) || { left: innerWidth / 2 - 190, right: innerWidth / 2 - 190, top: 90 };
    if (ancla && !c.contains(ancla)) this.ancla = ancla;
    this.rect = r;
    c.dataset.rama = p.rama; c.innerHTML = this.html(p); c.hidden = false; c.scrollTop = 0;
    c.setAttribute('aria-label', 'Ficha');
    if (innerWidth > 720) {
      const w = c.offsetWidth, h = c.offsetHeight, m = 12;
      let x = r.right + m; if (x + w > innerWidth - m) x = r.left - w - m; if (x < m) x = Math.min(Math.max(m, r.left), innerWidth - w - m);
      const y = Math.min(Math.max(r.top, 68), Math.max(68, innerHeight - h - m));
      c.style.left = x + scrollX + 'px'; c.style.top = y + scrollY + 'px';
    }
    c.focus({ preventScroll: true });
  },
  cierra() { const c = $('#ficha'); if (c.hidden) return; c.hidden = true; this.rect = null; if (this.ancla && this.ancla.isConnected) this.ancla.focus({ preventScroll: true }); this.ancla = null; }
};

/* Arranque y eventos */
const Ojo = {
  puesto: false,
  svg() { $$('svg .vivo').forEach(t => this.puesto ? t.setAttribute('filter', 'url(#desenfoque)') : t.removeAttribute('filter')); }, // Safari no difumina SVG con CSS
  pon(v) { this.puesto = v; document.body.classList.toggle('oculto', v); const b = $('#ojo'), t = v ? 'Mostrar los nombres de las personas vivas' : 'Ocultar los nombres de las personas vivas'; b.setAttribute('aria-pressed', v); b.title = t; b.setAttribute('aria-label', t); this.svg(); try { localStorage.setItem('ojo', v ? '1' : '0'); } catch (e) { } }
};
const Buscador = {
  sel: 0, res: [],
  busca(q) {
    const t = sinTildes(q).split(/\s+/).filter(Boolean), ul = $('#sugerencias');
    this.res = t.length ? D.personas.filter(p => !p.sinNombre && t.every(x => sinTildes(completo(p) + ' ' + (p.apodo || '')).includes(x))).slice(0, 12) : [];
    this.sel = 0; ul.hidden = !t.length; $('#buscar').setAttribute('aria-expanded', !!t.length);
    ul.innerHTML = this.res.map((p, i) => `<li role="option" data-id="${p.id}" aria-selected="${!i}"><span class="${viva(p) ? 'vivo' : ''}">${esc(completo(p))}</span><small>${soloTexto(p.parentesco)}</small></li>`).join('') || '<li>No hay nadie con ese nombre</li>';
  },
  elige(id) { $('#buscar').value = ''; this.cierra(); const e = $(`#lienzo [data-ficha="${id}"]`); if (e) { e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); } Ficha.rect = null; Ficha.abre(id, e || null); },
  cierra() { $('#sugerencias').hidden = true; $('#buscar').setAttribute('aria-expanded', 'false'); }
};
function pulsa(e) {
  const t = e.target.closest('[data-ficha],[data-doc],[data-foto],[data-plan],[data-filtro]');
  if (!t) return false;
  const d = t.dataset;
  if (d.ficha) { if (!$('#visor').hidden) Visor.cierra(); Ficha.abre(d.ficha, t); }
  else if (d.doc) { const l = Secciones.docs || D.documentos, i = l.findIndex(x => x.id === d.doc); i < 0 ? Visor.abre(D.documentos, D.documentos.findIndex(x => x.id === d.doc)) : Visor.abre(l, i); }
  else if (d.foto) Visor.abre(D.fotos, +d.foto);
  else if (d.plan) { Ficha.cierra(); ($('#plan-' + d.plan) || $('#plan')).scrollIntoView({ block: 'center' }); }
  else if (d.filtro) Secciones.documentos(Secciones.filtro === d.filtro ? null : d.filtro);
  return true;
}
function arranca() {
  ['portada', 'anecdotas', 'fotos', 'documentos', 'recorrido', 'lugares', 'apellidos', 'plan'].forEach(s => Secciones[s]());
  let guardado = false; try { guardado = localStorage.getItem('ojo') === '1'; } catch (e) { }
  Ojo.pon(guardado); Arbol.pinta();

  $('#ojo').addEventListener('click', () => Ojo.pon(!Ojo.puesto));
  $('#ramas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) Arbol.resalta(Arbol.rama === b.dataset.rama ? null : b.dataset.rama); });
  $$('[data-vista]').forEach(b => b.addEventListener('click', () => { Arbol.vista = b.dataset.vista; $$('[data-vista]').forEach(x => x.setAttribute('aria-pressed', x === b)); Ficha.cierra(); Arbol.pinta(); }));
  $('#ir-a-mi').addEventListener('click', () => { Arbol.centra(); $(`#lienzo [data-ficha="${D.config.yo}"]`).scrollIntoView({ block: 'center', inline: 'center' }); });
  $('#otros').addEventListener('click', e => { const p = $('#parientes'); p.hidden = !p.hidden; e.currentTarget.setAttribute('aria-expanded', !p.hidden); });
  document.addEventListener('click', e => {
    if (pulsa(e)) return;
    if (e.target.closest('.cerrar')) return Ficha.cierra();
    if (e.target.closest('.salir')) return Visor.cierra();
    const v = e.target.closest('.visor .mandos button'); if (v) return v.dataset.v ? Visor.mueve(+v.dataset.v) : Visor.acerca(+v.dataset.z);
    if (!e.target.closest('#ficha')) Ficha.cierra();
    if (!e.target.closest('.buscador')) Buscador.cierra();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#visor').hidden) Visor.cierra(); else Ficha.cierra(); Buscador.cierra(); }
    if (!$('#visor').hidden && /^Arrow(Left|Right)$/.test(e.key)) Visor.mueve(e.key === 'ArrowLeft' ? -1 : 1);
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[role=button]')) { e.preventDefault(); pulsa(e); }
  });
  const b = $('#buscar');
  b.addEventListener('input', () => Buscador.busca(b.value));
  b.addEventListener('keydown', e => {
    const n = Buscador.res.length; if (!n) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); Buscador.sel = (Buscador.sel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; $$('#sugerencias li').forEach((l, i) => l.setAttribute('aria-selected', i === Buscador.sel)); }
    if (e.key === 'Enter') { e.preventDefault(); Buscador.elige(Buscador.res[Buscador.sel].id); }
  });
  $('#sugerencias').addEventListener('click', e => { const l = e.target.closest('li[data-id]'); if (l) { e.stopPropagation(); Buscador.elige(l.dataset.id); } });
  let r; addEventListener('resize', () => { clearTimeout(r); r = setTimeout(() => { if ($('#lienzo').clientWidth !== Arbol.anchoPintado) { Ficha.cierra(); Arbol.pinta(); } }, 150); });
  const enlaces = $$('.barra nav a'), mira = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) enlaces.forEach(a => a.classList.toggle('activa', a.hash === '#' + x.target.id)); }), { rootMargin: '-30% 0px -65% 0px' });
  $$('main>section').forEach(s => mira.observe(s));
}
/* Hay que esperar a la tipografía para medir bien los nombres */
Promise.race([Promise.all(['400 17px Figtree', '750 17px Figtree'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]).then(arranca, arranca);

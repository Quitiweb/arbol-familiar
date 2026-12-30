/* Visor de fotos y documentos: zoom, flechas y panel */
const Visor = {
  lista: [], i: 0, pagina: 0, zoom: 1,
  abre(lista, i) { this.lista = lista; this.i = i; this.pagina = 0; this.zoom = 1; this.antes = document.activeElement; $('#visor').hidden = false; document.body.style.overflow = 'hidden'; Ficha.cierra(); this.pinta(); },
  cierra() { $('#visor').hidden = true; $('#visor').innerHTML = ''; document.body.style.overflow = ''; if (this.antes && this.antes.isConnected) this.antes.focus({ preventScroll: true }); },
  mueve(d) {
    const pags = (this.lista[this.i].paginas || []).length;
    if (this.pagina + d >= 0 && this.pagina + d < pags) this.pagina += d;
    else { this.i = (this.i + d + this.lista.length) % this.lista.length; const n = (this.lista[this.i].paginas || []).length; this.pagina = d < 0 && n ? n - 1 : 0; }
    this.zoom = 1; this.pinta();
  },
  acerca(k) { this.zoom = Math.min(5, Math.max(1, this.zoom * k)); this.pinta(); },
  pinta() {
    const x = this.lista[this.i], esDoc = !x.tipo, src = esDoc ? (x.paginas || [])[this.pagina] : x.archivo;
    const quien = (x.personas || []).map(i => boton(i)); let hoja;
    if (!src) hoja = `<div class="fichadoc"><h3>${esc(x.titulo)}</h3><p>${esc(x.que)}</p><p>${conNombres(x.transcripcion || '')}</p></div>`;
    else if (x.tipo === 'video') hoja = `<div class="hoja"><video src="${src}" controls></video></div>`;
    else if (x.tipo === 'audio') hoja = `<audio src="${src}" controls></audio>`;
    else hoja = `<div class="hoja${this.zoom === 1 && !esDoc ? ' encaja' : ''}" style="${this.zoom > 1 ? `--w:${900 * this.zoom}px` : ''}"><img src="${src}" alt="${esc(x.titulo || 'Foto familiar')}">${(x.marcas || []).filter(m => (m.pagina || 0) === this.pagina).map(m => `<i class="marca" style="left:${m.x}%;top:${m.y}%;width:${m.w}%;height:${m.h}%"></i>`).join('')}</div>`;
    const lugar = x.lugar ? L[x.lugar].nombre : '';
    $('#visor').innerHTML = `<button class="salir" aria-label="Cerrar">×</button><div class="escena">${hoja}</div><aside><h3>${esc(x.titulo || [x.anio, lugar].filter(Boolean).join(', '))}</h3>
      ${esDoc ? `<p><strong>Qué es.</strong> ${esc(x.que)}</p>` : `<p>${conNombres(x.texto || '')}</p>`}${quien.length ? `<p><strong>${esDoc ? 'De quién habla' : 'Quién sale'}.</strong> ${lista(quien)}</p>` : ''}
      ${x.anio ? `<p><strong>Año.</strong> ${esc(x.anio)}</p>` : ''}${lugar ? `<p><strong>Lugar.</strong> ${esc(lugar)}</p>` : ''}${x.procedencia ? `<p><strong>De dónde sale.</strong> ${esc(x.procedencia)}</p>` : ''}${esDoc && src && x.transcripcion ? `<p><strong>Qué dice.</strong> ${conNombres(x.transcripcion)}</p>` : ''}</aside>
      <div class="mandos"><button data-v="-1" aria-label="Anterior">←</button><button data-v="1" aria-label="Siguiente">→</button><button data-z="1.5" aria-label="Acercar">+</button><button data-z="0.667" aria-label="Alejar">−</button></div>`;
    $('#visor').focus();
  }
};

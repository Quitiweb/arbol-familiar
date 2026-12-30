/* Pide la contraseña la primera vez, descifra los datos y arranca la web.
   La contraseña no está en ningún archivo: sin ella, los datos no se pueden leer. */
(() => {
  const C = window.DATOS_CIFRADOS, de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), a64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const guarda = k => { try { localStorage.setItem('llave', k); } catch (e) { } };
  async function deriva(clave) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveBits']);
    return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: de64(C.sal), iterations: C.vueltas }, base, 256);
  }
  async function abre(bits) {
    const k = await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['decrypt']);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: de64(C.iv) }, k, de64(C.datos)));
  }
  function arranca(codigo) {
    const s = document.createElement('script'); s.textContent = codigo; document.body.append(s);
    document.body.classList.remove('cerrada');
    for (const f of ['base', 'arbol', 'ficha', 'visor', 'secciones', 'app']) { const e = document.createElement('script'); e.src = `js/${f}.js`; e.async = false; document.body.append(e); }
  }
  const aviso = t => { document.getElementById('porton-aviso').textContent = t; };
  document.getElementById('porton').addEventListener('submit', async e => {
    e.preventDefault(); aviso('Abriendo…');
    try { const bits = await deriva(document.getElementById('clave').value), t = await abre(bits); guarda(a64(bits)); arranca(t); }
    catch (err) { aviso('La contraseña no es correcta.'); document.getElementById('clave').select(); }
  });
  let llave = null; try { llave = localStorage.getItem('llave'); } catch (e) { }
  if (llave) abre(de64(llave)).then(arranca, () => document.getElementById('clave').focus());
  else document.getElementById('clave').focus();
})();

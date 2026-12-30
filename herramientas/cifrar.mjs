// Une los archivos de datos/, los cifra con la contraseña de .clave y escribe datos-cifrados.js
// Uso: node herramientas/cifrar.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { webcrypto as c } from 'node:crypto';
const raiz = new URL('../', import.meta.url), lee = f => readFileSync(new URL(f, raiz), 'utf8');
if (!existsSync(new URL('.clave', raiz))) { console.error('Falta el archivo .clave con la contraseña.'); process.exit(1); }
const clave = lee('.clave').trim(), vueltas = 600000;
const texto = ['personas', 'lugares', 'historias', 'documentos', 'fotos', 'plan'].map(f => lee(`datos/${f}.js`)).join('\n');
new Function('window', texto.replace(/^DATOS\./gm, 'window.DATOS.'))({}); // avisa si hay un error de escritura
// La sal se conserva para que nadie tenga que volver a escribir la contraseña tras cada cambio
let sal; try { sal = Buffer.from(lee('datos-cifrados.js').match(/"sal":"([^"]+)"/)[1], 'base64'); } catch { sal = c.getRandomValues(new Uint8Array(16)); }
const iv = c.getRandomValues(new Uint8Array(12)), b64 = b => Buffer.from(b).toString('base64');
const base = await c.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveKey']);
const k = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: vueltas }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const datos = await c.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(texto));
writeFileSync(new URL('datos-cifrados.js', raiz), `window.DATOS_CIFRADOS=${JSON.stringify({ sal: b64(sal), iv: b64(iv), vueltas, datos: b64(datos) })};\n`);
console.log('Listo: datos-cifrados.js actualizado.');

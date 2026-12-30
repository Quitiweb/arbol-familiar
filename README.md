# Árbol familiar

Web estática (HTML, CSS y JavaScript, sin dependencias) con contraseña. Se puede publicar tal cual con GitHub Pages.

## Cómo se protegen los datos

Este repositorio es público, así que **los datos de la familia no se suben en claro**. Los archivos de `datos/` se quedan en el ordenador (están en `.gitignore`). A GitHub solo va `datos-cifrados.js`, que no se puede leer sin la contraseña.

La contraseña está en el archivo `.clave`, que tampoco se sube. Haz una copia de seguridad de la carpeta: en GitHub no hay ninguna copia legible de los datos.

La web pide la contraseña la primera vez y la recuerda en ese navegador. Quien consiga el archivo cifrado puede probar contraseñas sin límite, así que cuanto más larga sea, mejor. Para cambiarla, edita `.clave`, borra `datos-cifrados.js` y vuelve a cifrar.

## Añadir o corregir datos

1. Edita los archivos de `datos/`.
2. Ejecuta `node herramientas/cifrar.mjs`.
3. Abre `index.html` y comprueba el cambio.

| Archivo | Qué contiene |
| --- | --- |
| `datos/personas.js` | Personas, parejas y listas de parientes |
| `datos/lugares.js` | Pueblos, con sus coordenadas, y el álbum |
| `datos/historias.js` | Anécdotas |
| `datos/documentos.js` | Documentos |
| `datos/fotos.js` | Fotos, vídeos y audios |
| `datos/plan.js` | Qué falta por encontrar y origen del apellido |

### Una persona

Cada persona aparece una sola vez. El árbol, las fichas, el recorrido, los lugares y los apellidos salen de ahí.

```js
{ id: 'identificador', nombre: 'Nombre', apellidos: 'Primero Segundo', rama: 'pp', parentesco: 'Mi tatarabuelo',
  padre: 'id-del-padre', madre: 'id-de-la-madre',
  nac: { f: '1880-05-14', l: 'estepona' },     // f: año o año-mes-día; l: id del lugar; aprox: true si es aproximado
  mue: { f: '1950', aprox: true },
  vive: false,                                 // true, false o null si no consta (se trata como viva)
  oficio: '…', historia: '…', nota: '…',
  estado: 'documento',                         // documento, familia, probable o sin
  estados: { mue: 'probable' },                // si un dato tiene otro estado
  fuente: '…', fuentes: { mue: '…' } }
```

Para que alguien suba al árbol como antepasado, pon su `id` en `padre` o `madre` de su hijo. La fila nueva se crea sola.

Ramas: `pp` abuelo paterno, `pm` abuela paterna, `mp` abuelo materno, `mm` abuela materna, `yo` para mis hermanos y yo.

Las bodas van en `DATOS.parejas`: `{ a: 'id', b: 'id', boda: { f: '1950', l: 'malaga' } }`.

En cualquier texto, `[[id]]` escribe el nombre de esa persona y lo hace pulsable; `[[id|otro texto]]` cambia lo que se lee. Úsalo siempre con personas vivas: es lo que permite que el botón del ojo las tape.

### Fotos y documentos

Los ejemplos están al principio de `datos/fotos.js` y `datos/documentos.js`. Las fotos familiares y los documentos tampoco se suben a GitHub por ahora: se ven en el ordenador, pero hay que cifrarlos antes de publicarlos. Las fotos de pueblos, en `fotos/pueblos/`, sí se suben.

## Tipografías

Familjen Grotesk y Figtree, con licencia SIL Open Font License. Están en `fonts/`.

<div align="center">

<img src="docs/img/banner.png" alt="Anti Publicidad — extensión para Google Chrome" width="100%">

<br>

![Versión](https://img.shields.io/badge/versión-1.1.6-d93025?style=for-the-badge)
![Chrome](https://img.shields.io/badge/Google_Chrome-Manifest_V3-1a73e8?style=for-the-badge&logo=googlechrome&logoColor=white)
![Idioma](https://img.shields.io/badge/idioma-español-188038?style=for-the-badge)

**Bloquea la publicidad de Gmail, Outlook, Facebook y de toda la web,<br>y evita los acortadores de enlaces llenos de anuncios.**

[Instalación](#-instalación) · [Cómo se usa](#-cómo-se-usa) · [Qué hace](#-qué-hace) · [Preguntas frecuentes](#-preguntas-frecuentes)

</div>

---

## ✨ Qué hace

| | Función | Descripción |
|:-:|---|---|
| 🌐 | **Anuncios en toda la web** | Bloquea más de 100 redes de publicidad (Google Ads, Taboola, Outbrain, Criteo, PopAds…) antes de que se descarguen. |
| ✉️ | **Gmail** | Oculta los correos patrocinados ("Anuncio") de la bandeja de entrada y de las pestañas Promociones y Social. |
| 📨 | **Outlook** | Bloquea los servidores de anuncios de Microsoft y oculta los correos patrocinados y los banners. |
| 👥 | **Facebook** | Oculta las publicaciones "Patrocinado" del inicio, grupos y perfiles, y el bloque de anuncios de la columna derecha. |
| 🔗 | **Acortadores con publicidad** | En vez de abrir páginas como adf.ly, ouo.io o linkvertise, te muestra el destino real y te deja ir directo. |
| 🧹 | **Limpieza de enlaces** | Quita redirecciones de rastreo y parámetros como `utm_*`, `fbclid` o `gclid`. |
| 🪟 | **Ventanas emergentes** | Cierra solas las pestañas emergentes que abren las redes de publicidad. |
| 🕵️ | **Rastreadores** | Bloquea Google Analytics, Hotjar, Clarity y otros (se puede desactivar). |

### ✉️ Gmail y Outlook: sin correos patrocinados

<img src="docs/img/correo.png" alt="Bandeja de entrada antes y después de la extensión" width="100%">

### 👥 Facebook: solo lo que publican tus amigos

<img src="docs/img/redes.png" alt="Inicio de Facebook antes y después de la extensión" width="100%">

### 🔗 Acortadores: directo al destino, sin esperas

<img src="docs/img/acortador.png" alt="Página que muestra el destino real de un enlace acortado" width="100%">

### 🧹 Enlaces limpios, sin rastreo

<img src="docs/img/enlaces.png" alt="Enlace con parámetros de rastreo y el mismo enlace limpio" width="100%">

---

## 📥 Instalación

La extensión se instala en Chrome en modo de desarrollador. Solo se hace una vez y toma un minuto.

### Paso 1: Descarga el proyecto

1. Arriba en esta página, pulsa el botón verde **`<> Code`** y luego **Download ZIP**.
2. Descomprime el archivo ZIP en una carpeta que no vayas a borrar, por ejemplo `Documentos\Anti Publicidad`.

> 💡 Si usas Git, también puedes clonarlo:
> ```bash
> git clone https://github.com/georgecodefire20/anti-publicidad-chrome.git
> ```

### Paso 2: Cárgala en Chrome

<img src="docs/img/instalacion.png" alt="Pantalla chrome://extensions con los pasos marcados" width="100%">

1. Abre Chrome, escribe `chrome://extensions` en la barra de direcciones y pulsa **Enter**.
2. Arriba a la derecha, activa **Modo de desarrollador** ①.
3. Pulsa **Cargar extensión sin empaquetar** ②.
4. Elige la carpeta que descomprimiste (la que contiene `manifest.json`) y pulsa **Seleccionar carpeta**.
5. Aparecerá **Anti Publicidad** en la lista ③. ¡Listo!

### Paso 3: Fíjala en la barra

Pulsa el icono de la pieza de rompecabezas 🧩 junto a la barra de direcciones y luego el alfiler 📌 junto a **Anti Publicidad**. Así siempre verás el icono rojo y el número de anuncios bloqueados.

> ⚠️ Recarga las pestañas que ya tenías abiertas (Gmail, Outlook, Facebook…) para que empiece a funcionar en ellas.
>
> ⚠️ No borres ni muevas la carpeta: Chrome carga la extensión directamente desde ahí. Si la mueves, repite el paso 2.

---

## 🖱️ Cómo se usa

No tienes que hacer nada: la extensión trabaja sola en cuanto la instalas. Si quieres ajustar algo, pulsa su icono.

<img src="docs/img/popup-guia.png" alt="Ventana de la extensión con sus partes numeradas" width="100%">

| | Opción | Para qué sirve |
|:-:|---|---|
| ① | **Interruptor general** | Enciende o apaga toda la extensión. |
| ② | **Contadores** | Muestran cuántas solicitudes de publicidad se bloquearon y cuántos anuncios se ocultaron en la página actual. |
| ③ | **Desactivar en este sitio** | Si una página no funciona bien o te pide quitar el bloqueador, la extensión deja de actuar solo en ese sitio. Pulsa de nuevo para reactivarla. |
| ④ | **Funciones por separado** | Activa o desactiva cada función: rastreadores, acortadores, limpieza de enlaces y ventanas emergentes. |

Después de cambiar una opción, pulsa **Recargar página** para aplicarla.

### Opciones disponibles

| Opción | Viene activada | Qué hace |
|---|:-:|---|
| Bloquear rastreadores | ✅ | Bloquea Google Analytics, Hotjar, Clarity y otros servicios que siguen lo que haces. |
| Bloquear acortadores con publicidad | ✅ | Intercepta adf.ly, ouo.io, linkvertise, shorte.st y similares. |
| Revisar acortadores comunes | ⬜ | Antes de abrir bit.ly, tinyurl, t.co, etc., te muestra a dónde llevan. |
| Limpiar enlaces de rastreo | ✅ | Quita las redirecciones de Google, Outlook y Facebook, y los parámetros de rastreo. |
| Cerrar ventanas emergentes de anuncios | ✅ | Cierra las pestañas que abren solas las redes de publicidad. |

---

## ❓ Preguntas frecuentes

<details>
<summary><b>Una página dejó de funcionar o me pide desactivar el bloqueador</b></summary>

Pulsa el icono de la extensión y luego **Desactivar en este sitio**. Recarga la página. La extensión seguirá funcionando en todas las demás páginas.
</details>

<details>
<summary><b>Volvió a aparecer un anuncio en Gmail, Outlook o Facebook</b></summary>

Estos sitios cambian su diseño a menudo. Recarga la página; si el anuncio sigue ahí, hay que ajustar `content/content.js`. Si abres la consola (F12), verás mensajes `[Anti Publicidad] …` cada vez que se oculta un anuncio.
</details>

<details>
<summary><b>¿Por qué no bloquea los anuncios de Historias o Reels de Facebook?</b></summary>

Facebook muestra esos anuncios de una forma que no siempre se puede distinguir del contenido normal, así que algunos pueden pasar.
</details>

<details>
<summary><b>El acortador no encontró el destino real</b></summary>

Algunos acortadores no dejan conocer el destino sin pasar por sus anuncios. En ese caso puedes pulsar **Abrir el acortador de todos modos**.
</details>

<details>
<summary><b>¿La extensión recopila mis datos?</b></summary>

No. No tiene servidor propio, no pide cuentas y no envía tu información a ningún lado. Lo único que consulta por su cuenta es el propio acortador, para averiguar a dónde lleva un enlace.
</details>

<details>
<summary><b>¿Cómo la actualizo?</b></summary>

Descarga de nuevo el proyecto, reemplaza los archivos de la carpeta y en `chrome://extensions` pulsa el botón de recargar (↻) de la extensión.
</details>

<details>
<summary><b>¿Cómo la desinstalo?</b></summary>

Ve a `chrome://extensions` y pulsa **Quitar** en la tarjeta de Anti Publicidad. Después ya puedes borrar la carpeta.
</details>

---

## 🛠️ Para desarrolladores

### Estructura del proyecto

```
manifest.json            Configuración de la extensión (Manifest V3)
lists.js                 Listas de dominios, acortadores y etiquetas de anuncios
background.js            Ajustes, acortadores, ventanas emergentes y contadores
content/content.js       Oculta anuncios en Gmail, Outlook, Facebook y webs; limpia enlaces
rules/*.json             Reglas de bloqueo de red (generadas desde lists.js)
popup/                   Ventana que aparece al pulsar el icono
blocked/                 Página que se muestra al interceptar un acortador
icons/                   Iconos de la extensión
tools/generar-reglas.js  Regenera rules/*.json
docs/img/                Imágenes de este manual
```

### Agregar o quitar dominios bloqueados

1. Edita las listas en `lists.js`.
2. Regenera las reglas:
   ```bash
   node tools/generar-reglas.js
   ```
3. En `chrome://extensions`, pulsa el botón de recargar (↻) de la extensión.

Si solo cambias código (por ejemplo `content/content.js`), basta con el paso 3.

---

<div align="center">

Hecho con ❤️ por [georgecodefire20](https://github.com/georgecodefire20)

</div>

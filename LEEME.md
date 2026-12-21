# Anti Publicidad — extensión para Google Chrome

Bloquea la publicidad de **Gmail**, **Outlook**, **Facebook** y de las páginas web en general, y evita los
**acortadores de enlaces con anuncios** (adf.ly, ouo.io, linkvertise, shorte.st, etc.).

## Qué hace

| Función | Cómo funciona |
|---|---|
| Bloqueo de anuncios en toda la web | Bloquea más de 100 redes de publicidad (Google Ads, Taboola, Outbrain, Criteo, PopAds…) antes de que se descarguen. |
| Gmail | Oculta los correos patrocinados ("Anuncio") de la bandeja de entrada y las pestañas Promociones/Social. |
| Outlook (outlook.live.com / office.com) | Bloquea los servidores de anuncios de Microsoft (adnxs, msads…), oculta los correos patrocinados de la lista y los banners. |
| Facebook | Oculta las publicaciones "Publicidad" / "Patrocinado" del inicio, grupos y perfiles (aunque Facebook disfrace la palabra), y el bloque "Patrocinado" de la columna derecha. También bloquea el píxel de Facebook que rastrea lo que haces en otras webs. |
| Acortadores con publicidad | En lugar de abrir la página llena de anuncios, muestra una página propia con el enlace, intenta averiguar el destino real y te deja ir directo. |
| Acortadores comunes (opcional) | Con la opción activada, bit.ly, tinyurl, t.co… muestran a dónde llevan antes de abrirlos. |
| Limpieza de enlaces | Quita las redirecciones de rastreo (google.com/url, Safelinks de Outlook, l.facebook.com…) y parámetros como `utm_*`, `fbclid`, `gclid`. |
| Ventanas emergentes | Cierra automáticamente las pestañas emergentes que abren redes de publicidad. |
| Rastreadores | Bloquea Google Analytics, Hotjar, Clarity y otros (se puede desactivar). |

El icono muestra en rojo cuántas solicitudes de publicidad se bloquearon en la página actual.

## Instalación en Chrome (paso a paso)

1. Abre Google Chrome.
2. Escribe en la barra de direcciones `chrome://extensions` y pulsa **Enter**.
3. Arriba a la derecha, activa el interruptor **Modo de desarrollador**.
4. Pulsa el botón **Cargar extensión sin empaquetar** (arriba a la izquierda).
5. Selecciona la carpeta `D:\Plugin Anti Publicidad Chrome` (la que contiene `manifest.json`) y pulsa **Seleccionar carpeta**.
6. La extensión aparece en la lista como **Anti Publicidad - Gmail, Outlook y Web**.
7. Pulsa el icono de la pieza de rompecabezas 🧩 junto a la barra de direcciones y fija (📌) **Anti Publicidad** para tenerla siempre visible.
8. Recarga las pestañas que ya tenías abiertas (Gmail, Outlook, etc.) para que empiece a funcionar en ellas.

> No borres ni muevas la carpeta: Chrome carga la extensión directamente desde ahí.
> Si la mueves, repite los pasos 4 y 5.

## Uso

Haz clic en el icono de la extensión para:

- **Activar / desactivar** todo con el interruptor de arriba.
- **Desactivar en este sitio** si una página no funciona bien con el bloqueo (lista blanca).
- Activar o desactivar cada función por separado.
- Después de cambiar algo, pulsa **Recargar página**.

## Actualizar las listas de bloqueo

Las listas de dominios están en `lists.js`. Si agregas o quitas dominios:

1. Abre una terminal en la carpeta y ejecuta:
   ```bash
   node tools/generar-reglas.js
   ```
2. Ve a `chrome://extensions` y pulsa el botón de recargar (↻) de la extensión.

Si solo cambias código (por ejemplo `content/content.js`), basta con el paso 2.

## Estructura

```
manifest.json            Configuración de la extensión (Manifest V3)
lists.js                 Listas de dominios, acortadores, etiquetas de anuncios
background.js            Ajustes, acortadores, ventanas emergentes, contadores
content/content.js       Oculta anuncios en Gmail, Outlook y webs; limpia enlaces
rules/*.json             Reglas de bloqueo de red (generadas desde lists.js)
popup/                   Ventana que aparece al pulsar el icono
blocked/                 Página que se muestra al interceptar un acortador
icons/                   Iconos
tools/generar-reglas.js  Regenera rules/*.json
```

## Limitaciones

- Gmail, Outlook y Facebook cambian su diseño a menudo. Si vuelve a aparecer algún anuncio, puede que
  haya que ajustar `content/content.js`. En la consola (F12) verás mensajes
  `[Anti Publicidad] …` cada vez que se oculta un anuncio.
- En Facebook, los anuncios dentro de Historias y Reels no siempre se pueden detectar.
- Algunos sitios detectan los bloqueadores y piden desactivarlos; usa **Desactivar en este sitio**.
- Para algunos acortadores con publicidad no es posible conocer el destino sin pasar por sus
  anuncios; en ese caso puedes elegir **Abrir el acortador de todos modos**.

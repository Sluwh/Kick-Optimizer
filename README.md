# >_ Kick Optimizer

Extensión ultraligera para Chromium (`Manifest V3`, ~14 KB en total, cero dependencias externas) diseñada para eliminar los tirones de FPS, el consumo innecesario de CPU/GPU y la carga de telemetría en **Kick.com**, manteniendo intacto el diseño original, el chat en vivo y **7TV**.

## ¿Qué problema resuelve?

Al abrir `kick.com`, la web dispara simultáneamente:
1. **Más de 1.650 animaciones CSS activas** (`skeleton`, `pulse`, `ping`) y decenas de capas con `backdrop-filter: blur()` sobre más de 6.000 nodos del DOM, provocando caídas bruscas de FPS y bloqueos del hilo principal (`LongTasks` > 1s).
2. **Más de 20 rastreadores, píxeles publicitarios y SDKs de telemetría en segundo plano** (TikTok Pixel, Meta Pixel, Datadog RUM, Datazoom, Mux Litix, UseInsider, Quora, OneTrust, DoubleClick/Sodar).
3. **Decodificación automática de video en segundo plano** (directos reproduciéndose solos en la portada + descargas `preview.mp4` y animaciones `.webm` ocultas) y más de 20 carruseles renderizados fuera de pantalla al mismo tiempo.

## ¿Cómo funciona?

- **Bloqueo nativo a nivel de red (`declarativeNetRequest`):** Corta 23 dominios y rutas de telemetría, píxeles, banners y previsualizaciones `preview.mp4` desde el motor de red del navegador antes de que descarguen o ejecuten JavaScript.
- **Eliminación quirúrgica de animaciones y blurs:** Desactiva los ~1.650 skeletons/pulsos infinitos y filtros `backdrop-filter` de GPU sin tocar transiciones de tooltips, menús flotantes ni emotes animados de **7TV**.
- **Virtualización de carruseles (`content-visibility: auto`):** Evita que Chromium calcule layout y pintura de las filas de categorías y recomendados que están fuera de pantalla hasta que scrolleás.
- **Control de decodificadores `<video>`:** Pausa el auto-play de directos en la portada (siguen funcionando al hacerles click) y frena videos decorativos en segundo plano, dejando intacto el reproductor principal (`IVS`) cuando entrás a un canal.
- **Panel en tiempo real:** Popup oscuro integrado al estilo de Kick con contadores en vivo (`Nodos DOM`, `Animaciones`, estado de `7TV`) e interruptores individuales que aplican cambios al vuelo sin recargar.

## Compatibilidad garantizada

No toca `cdn-cgi` (Cloudflare), `recaptcha`, `Amazon IVS`, WebSockets del chat ni los portales/emotes de **7TV** (`#seventv-root`). Podés iniciar sesión, chatear y usar 7TV con normalidad.

## Estructura del Código

| Archivo | Descripción |
| :--- | :--- |
| `manifest.json` | Configuración `Manifest V3` con permisos mínimos (`storage` y `declarativeNetRequest`). |
| `rules_telemetry.json` | Reglas de red para bloquear trackers, RUM y píxeles (TikTok, Meta, Datadog, Datazoom, Litix, UseInsider, Quora, OneTrust). |
| `rules_ads.json` | Reglas de red para bloquear banners externos (`DoubleClick`, `Sodar`) y videos ocultos (`preview.mp4`, `follow-animation.webm`). |
| `kick-lite.css` | Reglas CSS inyectadas en `document_start` (control de animaciones infinitas, blurs, `content-visibility` y limpieza de promos). |
| `content.js` | Script ligero de ciclo de vida SPA, pausa de auto-play en portada y lectura de métricas en tiempo real. |
| `popup.html` / `popup.css` / `popup.js` | Interfaz de control con toggles modulares en vivo. |

## Instalación rápida (Chrome / Brave / Edge / Opera)

1. Descargá este repositorio (`Code -> Download ZIP` y descomprimilo) o clonalo:
   ```bash
   git clone https://github.com/Sluwh/Kick-Optimizer.git
   ```
2. Abrí `chrome://extensions` en tu navegador.
3. Activá el **Modo de desarrollador** (arriba a la derecha).
4. Hacé click en **Cargar descomprimida** (`Load unpacked`) y seleccioná la carpeta del proyecto.

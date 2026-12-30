# 🎬 Cineplanet 3D — Complejo Interactivo (4 Salas + Lobby + Dulcería + Baños)

Experiencia web interactiva en **3D** construida con **Three.js (ES6 Modules)** inspirada en un complejo completo de **Cineplanet Perú**, optimizada para mantener 60 FPS fluidos en navegador.

## 🏛 Espacios incluidos (100% transitables a pie)

1. **Lobby Principal:** Fachada panorámica de vidrio, logotipo luminoso de Cineplanet, islas de sillones lounge, plantas y pantallas informativas.
2. **Boletería / Taquilla + 3 Quioscos de Autocompra:** Mostrador con 4 módulos POS, tablero digital de cartelera y tarifas en Soles (`S/`), postes de fila y quioscos táctiles interactivos (clic para emitir tu entrada).
3. **Dulcería / Confitería:** Mostrador con vitrina de snacks, 2 máquinas de canchita luminosas, dispensadores de bebidas, menú luminoso de combos y mesas altas (clic para pedir combo).
4. **Control de Entradas (QR):** Podio central de validación que conecta el Lobby con el pasillo de salas.
5. **Pasillo Principal de Salas:** Alfombra guía, vigas LED, señalética colgante y acceso continuo a todas las salas y servicios higiénicos; el paso se bloquea solo por paredes y mobiliario.
6. **SS.HH. (Baños Damas y Caballeros):** Vestíbulo interior, divisiones separadas para Caballeros y Damas, lavamanos sobre encimera de granito, espejos retroiluminados, secadores de manos, urinarios y cubículos con puertas.
7. **4 Salas de Cine:**
   - **Sala 01 · 2D Clásica:** 40 butacas interactivas con placas, portavasos y marcadores de fila; apliques, altavoces y cabina de proyección.
   - **Sala 02 · 3D RealD:** 40 butacas interactivas detalladas, gradas LED y acentos cian 3D.
   - **Sala 03 · Prime VIP:** 40 butacas individuales interactivas de terciopelo azul, con portavasos y el mismo estilo que Sala 04.
   - **Detalles compartidos:** las salas conservan líneas LED rojas y azules, zócalos, guías de piso, salidas y cabina/proyector. Los paneles Cineplanet decorativos están solo en el pasillo y el lobby; se retiraron las lámparas de pared, pero se mantienen las luces LED.
   - **Las cuatro salas:** pantallas de bienvenida con `cineplanet_welcome.png` y reproductor independiente por sala para archivos locales (`MP4`/`WebM`), streams **HLS (`.m3u8`)** y **YouTube (CSS3D)**. En Modo Cine se atenúan las lámparas cálidas y se apagan los LED; la luz proyectada sigue el color y brillo del video.
   - **Sala 04 · Digital:** 40 butacas interactivas (`A1–E8`) y haz volumétrico del proyector.
   - **Salas y asientos uniformes:** las cuatro salas miden 15 x 19.5 x 7.4 m y tienen 40 butacas del mismo modelo (`A1–E8`), cuatro a cada lado del pasillo central.

## 🚀 Cómo ejecutarlo en local

Por políticas CORS de módulos ES6 y texturas, ábrelo con un servidor local:

- **VS Code:** Clic derecho en `index.html` → **Open with Live Server**.
- **Python 3:**
  ```bash
  cd CineVirtual3D
  python -m http.server 5500
  ```
  Luego abre `http://localhost:5500` en tu navegador.

## 🕹 Controles

- **W A S D / Flechas:** Caminar por todo el complejo (**Shift** para caminar más rápido).
- **Arrastrar Mouse:** Mirar alrededor · **Rueda del Mouse:** Zoom.
- **Panel lateral → Explorar Complejo:** Teletransporte en 1 clic a Lobby, Boletería, Dulcería, Pasillo, Baños o cualquiera de las 4 Salas.
- **Clic en Quioscos / Boletería / Dulcería:** Interacción rápida con notificaciones.
- **Clic en cualquier butaca:** Sentarse y activar **Modo Cine** y el telón de esa sala.
- **Luces:** Las lámparas de las salas son cálidas; las tiras LED se apagan en Modo Cine y la pantalla ilumina según el video cargado.
- **Esc:** Volver a la vista panorámica.

# Mini Cancha - Goal Tracker

Sistema de marcador para una mini cancha de futbol 2 vs 2. El proyecto combina una aplicacion web en Next.js con microcontroladores ESP32 conectados por ESP-NOW para registrar goles desde dos porterias fisicas sin cablear cada porteria hasta la computadora.

## Como funciona

El sistema tiene tres partes:

- Dashboard web: muestra registro de jugadores, marcador, cronometro, pantalla final y panel de administrador.
- ESP32 maestro: se conecta por USB a la computadora y recibe por ESP-NOW los goles detectados por las porterias.
- ESP32-C3 esclavos: uno por porteria. Cada esclavo lee un boton/sensor y envia el gol al maestro usando ESP-NOW.

Flujo de datos:

```text
Boton porteria -> ESP32-C3 esclavo -> ESP-NOW -> ESP32 maestro -> USB Serial -> Dashboard web
```

Cuando el esclavo de la porteria 1 detecta gol, el maestro escribe por serial:

```text
GOAL:1
```

Cuando el esclavo de la porteria 2 detecta gol:

```text
GOAL:2
```

La app web escucha esos mensajes y actualiza el marcador.

## Documentacion

- `README_ESP32.md`: guia completa de hardware, ESP-NOW, carga de firmware y prueba del sistema.

## Estructura

- `app/`: paginas principales de Next.js.
- `components/`: pantallas de registro, juego, final y administracion.
- `scripts/esp32_master.ino`: firmware del ESP32 maestro.
- `scripts/esp32_slave_player1.ino`: firmware del esclavo de la porteria/jugador 1.
- `scripts/esp32_slave_player2.ino`: firmware del esclavo de la porteria/jugador 2.
- `public/`: assets publicos del dashboard.

## Ejecutar la app web

Instalar dependencias:

```bash
npm install
```

Ejecutar en desarrollo:

```bash
npm run dev
```

Abrir:

```text
http://localhost:3000
```

Usar Chrome o Edge para que funcione Web Serial.

## Uso basico

1. Cargar el firmware maestro en el ESP32 que ira conectado a la computadora.
2. Copiar la MAC del maestro desde el Monitor Serie.
3. Pegar esa MAC en los dos sketches esclavos.
4. Cargar cada sketch esclavo en su ESP32-C3 correspondiente.
5. Conectar el maestro por USB a la computadora.
6. Ejecutar el dashboard web en `localhost`.
7. Presionar `Ctrl + Shift + A` para abrir el panel de administrador.
8. Conectar el puerto serial del ESP32 maestro.
9. Salir del panel admin e iniciar el partido.

## Notas importantes

- El maestro debe permanecer conectado por USB a la computadora.
- Los esclavos no se conectan a la computadora durante el juego; solo necesitan alimentacion.
- Los esclavos usan ESP-NOW, no WiFi tradicional con router.
- El dashboard necesita permiso del navegador para acceder al puerto serial.
- Los botones de las porterias usan `INPUT_PULLUP`; el gol se detecta cuando el pin baja a `LOW`.

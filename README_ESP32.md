# Guia ESP32 - Sistema de deteccion de goles

Esta guia explica como preparar el sistema fisico de deteccion de goles para la mini cancha. El objetivo es que las dos porterias puedan reportar goles al marcador web sin cablear cada porteria hasta la computadora.

## Arquitectura del sistema

El sistema usa un esquema maestro/esclavo:

- ESP32 maestro: conectado por USB a la computadora. Recibe goles por ESP-NOW y los envia al dashboard por Serial USB.
- ESP32-C3 esclavo jugador 1: instalado en la porteria del jugador/equipo 1. Detecta boton/sensor y envia `player_id = 1`.
- ESP32-C3 esclavo jugador 2: instalado en la porteria del jugador/equipo 2. Detecta boton/sensor y envia `player_id = 2`.
- Dashboard web: corre en el navegador y escucha mensajes seriales `GOAL:1` y `GOAL:2`.

Diagrama:

```text
Porteria 1      ESP-NOW
ESP32-C3 #1  ------------\
                          \
                           > ESP32 maestro -- USB Serial --> Dashboard web
                          /
ESP32-C3 #2  ------------/
Porteria 2      ESP-NOW
```

## Por que ESP-NOW

ESP-NOW permite comunicacion directa entre placas ESP32 sin router WiFi. En este proyecto ayuda porque:

- Reduce cableado en la cancha.
- Cada porteria puede alimentarse por separado.
- El maestro concentra la comunicacion con la computadora.
- La latencia es baja para eventos simples como goles.
- No se requiere configurar una red WiFi externa.

## Hardware requerido

- 1 ESP32 DevKit v1 o similar para el maestro.
- 2 ESP32-C3 Super Mini o similar para las porterias.
- 2 botones momentaneos normalmente abiertos, sensores de impacto, sensores de paso o el mecanismo de deteccion que se use en cada porteria.
- Cables para conectar cada boton/sensor a su ESP32-C3.
- Alimentacion para cada esclavo.
- Cable USB para el maestro.

## Conexion electrica

### ESP32-C3 esclavo de cada porteria

Conexion recomendada para boton normalmente abierto:

```text
Boton pin 1 -> GPIO 9 del ESP32-C3
Boton pin 2 -> GND del ESP32-C3
```

El codigo usa:

```cpp
pinMode(BUTTON_PIN, INPUT_PULLUP);
```

Por eso no se necesita resistencia externa. El pin queda en `HIGH` normalmente y cambia a `LOW` cuando se presiona el boton.

### ESP32 maestro

```text
ESP32 maestro -> USB -> Computadora
```

El maestro no necesita boton. Solo escucha mensajes ESP-NOW y escribe eventos por Serial.

## Firmware incluido

Los sketches estan en la carpeta `scripts/`:

- `esp32_master.ino`: se carga en el ESP32 maestro.
- `esp32_slave_player1.ino`: se carga en el ESP32-C3 de la porteria 1.
- `esp32_slave_player2.ino`: se carga en el ESP32-C3 de la porteria 2.

## Preparar Arduino IDE

1. Instalar Arduino IDE.
2. Instalar soporte para ESP32.
3. En Arduino IDE, agregar la URL de placas ESP32 si hace falta:

```text
https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
```

4. Instalar/seleccionar las placas:
   - Maestro: `ESP32 Dev Module` o equivalente.
   - Esclavos: `ESP32C3 Dev Module` o equivalente.
5. Usar Monitor Serie a `115200` baudios.

## Paso 1: cargar el maestro y obtener su MAC

1. Abrir `scripts/esp32_master.ino`.
2. Seleccionar la placa del ESP32 maestro.
3. Seleccionar el puerto COM correcto.
4. Subir el codigo.
5. Abrir Monitor Serie a `115200`.
6. Copiar la linea:

```text
MAC Address: XX:XX:XX:XX:XX:XX
```

Ejemplo:

```text
MAC Address: 24:6F:28:AB:CD:EF
```

Esa MAC se debe convertir al formato usado por los esclavos:

```cpp
uint8_t masterAddress[] = {0x24, 0x6F, 0x28, 0xAB, 0xCD, 0xEF};
```

## Paso 2: configurar los esclavos

En cada archivo esclavo aparece esta linea:

```cpp
uint8_t masterAddress[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
```

Reemplazarla por la MAC real del maestro.

Ejemplo:

```cpp
uint8_t masterAddress[] = {0x24, 0x6F, 0x28, 0xAB, 0xCD, 0xEF};
```

Luego:

1. Abrir `scripts/esp32_slave_player1.ino`.
2. Pegar la MAC del maestro.
3. Cargarlo en el ESP32-C3 de la porteria 1.
4. Abrir `scripts/esp32_slave_player2.ino`.
5. Pegar la misma MAC del maestro.
6. Cargarlo en el ESP32-C3 de la porteria 2.

Cada archivo ya define su jugador:

```cpp
// Player 1
outgoingData.player_id = 1;

// Player 2
outgoingData.player_id = 2;
```

## Paso 3: probar ESP-NOW sin dashboard

Antes de usar la app web, probar solo hardware:

1. Conectar el maestro por USB.
2. Abrir Monitor Serie del maestro a `115200`.
3. Alimentar ambos esclavos.
4. Presionar el boton/sensor de porteria 1.
5. En el monitor del maestro debe aparecer:

```text
GOAL:1
Gol recibido de Jugador 1
```

6. Presionar el boton/sensor de porteria 2.
7. Debe aparecer:

```text
GOAL:2
Gol recibido de Jugador 2
```

Si esto funciona, ESP-NOW esta comunicando correctamente.

## Paso 4: conectar con el dashboard

1. Ejecutar la app web:

```bash
npm install
npm run dev
```

2. Abrir en Chrome o Edge:

```text
http://localhost:3000
```

3. Presionar:

```text
Ctrl + Shift + A
```

4. En el panel administrador, hacer clic en `Conectar al Puerto Serial`.
5. Seleccionar el puerto COM del ESP32 maestro.
6. Confirmar que el panel muestre conexion activa.
7. Salir del panel administrador.
8. Registrar nombres de jugadores.
9. Iniciar el partido.

Cuando llegue `GOAL:1`, la app suma al jugador 1. Cuando llegue `GOAL:2`, suma al jugador 2.

## Protocolo serial

El maestro envia texto plano al dashboard:

```text
GOAL:1
GOAL:2
```

El dashboard busca esas cadenas en:

- `components/admin-panel.tsx`
- `components/game-screen.tsx`

Baud rate:

```text
115200
```

## Panel administrador

Se abre con:

```text
Ctrl + Shift + A
```

Desde ahi se puede:

- Conectar/desconectar el puerto serial.
- Ver terminal de eventos.
- Sumar o restar goles manualmente.
- Reiniciar marcadores.
- Cambiar tiempo de partido.
- Enviar comandos de prueba.

Nota: los botones `Test Gol 1` y `Test Gol 2` escriben texto hacia el ESP32. El firmware maestro actual hace echo de comandos recibidos, pero los goles reales entran desde los esclavos por ESP-NOW.

## Ajustes utiles

En los esclavos:

```cpp
const int BUTTON_PIN = 9;
const int DEBOUNCE_TIME = 50;
const int GOAL_COOLDOWN = 1000;
```

- `BUTTON_PIN`: pin donde esta conectado el boton/sensor.
- `DEBOUNCE_TIME`: filtro contra rebote mecanico.
- `GOAL_COOLDOWN`: tiempo minimo entre goles para evitar dobles registros.

Si hay dobles goles, subir `GOAL_COOLDOWN`.

Si el sensor no responde, revisar `BUTTON_PIN`.

## Problemas comunes

### El dashboard no detecta el ESP32

- Usar Chrome o Edge.
- Abrir la app en `localhost`.
- Verificar cable USB.
- Revisar que Windows detecte el puerto COM.
- Cerrar Arduino IDE/Monitor Serie si esta usando el mismo puerto.

### Los esclavos no reportan goles

- Revisar que la MAC del maestro este bien escrita en ambos esclavos.
- Confirmar que el maestro este encendido.
- Confirmar que los esclavos tengan alimentacion.
- Verificar que todos usen `WiFi.mode(WIFI_STA)`.
- Probar primero desde el Monitor Serie del maestro.

### El boton marca goles dobles

- Subir `GOAL_COOLDOWN`.
- Revisar rebote mecanico del boton.
- Mejorar el montaje del sensor.

### El boton nunca marca gol

- Confirmar conexion entre GPIO 9 y GND.
- Confirmar que el pin correcto este definido en `BUTTON_PIN`.
- Recordar que con `INPUT_PULLUP`, presionado significa `LOW`.

## Checklist antes de operacion

- Maestro cargado y conectado por USB.
- MAC del maestro pegada en ambos esclavos.
- Esclavo 1 cargado con `player_id = 1`.
- Esclavo 2 cargado con `player_id = 2`.
- Botones/sensores conectados entre GPIO 9 y GND.
- Monitor Serie del maestro recibe `GOAL:1` y `GOAL:2`.
- Dashboard abierto en Chrome/Edge en `localhost`.
- Puerto serial conectado desde panel admin.

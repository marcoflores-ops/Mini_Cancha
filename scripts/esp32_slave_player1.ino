/*
 * ESP32-C3 ESCLAVO - PORTERÍA JUGADOR 1
 * Detecta cuando se presiona el botón en la portería
 * Envía señal al ESP32 maestro vía ESP-NOW
 * 
 * Hardware: ESP32-C3 Super Mini o similar
 * Pin: GPIO 9 (botón con pull-up interno)
 * 
 * IMPORTANTE: Cambiar MASTER_MAC_ADDRESS con la dirección MAC del ESP32 maestro
 */

#include <esp_now.h>
#include <WiFi.h>

// ⚠️ CAMBIAR ESTA DIRECCIÓN CON LA MAC DEL ESP32 MAESTRO
uint8_t masterAddress[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

// Configuración del botón
const int BUTTON_PIN = 9;  // Pin del botón
const int DEBOUNCE_TIME = 50;  // Tiempo de debounce en ms
const int GOAL_COOLDOWN = 1000;  // Tiempo mínimo entre goles (1 segundo)

bool lastButtonState = HIGH;
unsigned long lastDebounceTime = 0;
unsigned long lastGoalTime = 0;

// Estructura de datos a enviar
typedef struct struct_message {
  uint8_t player_id;
  uint8_t goal;
} struct_message;

struct_message outgoingData;
esp_now_peer_info_t peerInfo;

// Callback de envío
void OnDataSent(const uint8_t *mac_addr, esp_now_send_status_t status) {
  Serial.print("Estado de envío: ");
  Serial.println(status == ESP_NOW_SEND_SUCCESS ? "Exitoso" : "Fallido");
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("ESP32-C3 Slave - Portería Jugador 1");
  
  // Configurar pin del botón con pull-up interno
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  
  // Configurar WiFi en modo estación
  WiFi.mode(WIFI_STA);
  Serial.print("MAC Address: ");
  Serial.println(WiFi.macAddress());
  
  // Inicializar ESP-NOW
  if (esp_now_init() != ESP_OK) {
    Serial.println("Error inicializando ESP-NOW");
    return;
  }
  
  Serial.println("ESP-NOW inicializado");
  
  // Registrar callback de envío
  esp_now_register_send_cb(OnDataSent);
  
  // Registrar peer (ESP32 maestro)
  memcpy(peerInfo.peer_addr, masterAddress, 6);
  peerInfo.channel = 0;
  peerInfo.encrypt = false;
  
  if (esp_now_add_peer(&peerInfo) != ESP_OK) {
    Serial.println("Error agregando peer");
    return;
  }
  
  Serial.println("Sistema listo. Esperando goles...");
}

void loop() {
  // Leer estado del botón
  int buttonState = digitalRead(BUTTON_PIN);
  unsigned long currentTime = millis();
  
  // Debounce del botón
  if (buttonState != lastButtonState) {
    lastDebounceTime = currentTime;
  }
  
  if ((currentTime - lastDebounceTime) > DEBOUNCE_TIME) {
    // Si el botón fue presionado (LOW porque usa pull-up)
    if (buttonState == LOW && lastButtonState == HIGH) {
      // Verificar cooldown para evitar dobles detecciones
      if ((currentTime - lastGoalTime) > GOAL_COOLDOWN) {
        sendGoal();
        lastGoalTime = currentTime;
      }
    }
  }
  
  lastButtonState = buttonState;
  delay(10);
}

void sendGoal() {
  Serial.println("🎯 ¡GOL DETECTADO!");
  
  // Preparar datos
  outgoingData.player_id = 1;  // Jugador 1
  outgoingData.goal = 1;
  
  // Enviar datos
  esp_err_t result = esp_now_send(masterAddress, (uint8_t *)&outgoingData, sizeof(outgoingData));
  
  if (result == ESP_OK) {
    Serial.println("Señal de gol enviada correctamente");
  } else {
    Serial.println("Error enviando señal de gol");
  }
}

/*
 * ESP32 MAESTRO - Goal Tracking System
 * Recibe señales de los ESP32-C3 esclavos vía ESP-NOW
 * Envía información al dashboard web vía Serial USB
 * 
 * Hardware: ESP32 DevKit v1 o similar
 * Baud Rate: 115200
 */

#include <esp_now.h>
#include <WiFi.h>

// Estructura para recibir datos de los esclavos
typedef struct struct_message {
  uint8_t player_id;  // 1 o 2
  uint8_t goal;       // 1 = gol detectado
} struct_message;

struct_message incomingData;

// Callback cuando se recibe un mensaje ESP-NOW
void OnDataRecv(const uint8_t * mac, const uint8_t *incomingData, int len) {
  struct_message *data = (struct_message *)incomingData;
  
  if (data->goal == 1) {
    // Enviar señal de gol al dashboard vía Serial
    if (data->player_id == 1) {
      Serial.println("GOAL:1");
    } else if (data->player_id == 2) {
      Serial.println("GOAL:2");
    }
    
    // Debug info
    Serial.print("Gol recibido de Jugador ");
    Serial.println(data->player_id);
  }
}

void setup() {
  // Inicializar Serial
  Serial.begin(115200);
  Serial.println("ESP32 Master - Goal Tracking System");
  Serial.println("Esperando conexión con dashboard...");
  
  // Configurar WiFi en modo estación (necesario para ESP-NOW)
  WiFi.mode(WIFI_STA);
  
  // Inicializar ESP-NOW
  if (esp_now_init() != ESP_OK) {
    Serial.println("Error inicializando ESP-NOW");
    return;
  }
  
  Serial.println("ESP-NOW inicializado correctamente");
  Serial.print("MAC Address: ");
  Serial.println(WiFi.macAddress());
  
  // Registrar callback de recepción
  esp_now_register_recv_cb(OnDataRecv);
  
  Serial.println("Sistema listo. Esperando señales de las porterías...");
}

void loop() {
  // El ESP32 maestro solo escucha
  // Todas las acciones se manejan en el callback OnDataRecv
  
  // Opcional: Responder a comandos del dashboard
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    // Echo para debug
    Serial.print("Comando recibido: ");
    Serial.println(command);
  }
  
  delay(10);
}

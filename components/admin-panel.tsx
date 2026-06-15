"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import type { GameData } from "@/app/page"
import { Settings, TerminalIcon, X, Wifi, WifiOff } from "lucide-react"

interface AdminPanelProps {
  gameData: GameData
  setGameData: React.Dispatch<React.SetStateAction<GameData>>
  onExit: () => void
}

export function AdminPanel({ gameData, setGameData, onExit }: AdminPanelProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [terminalLog, setTerminalLog] = useState<string[]>([])
  const [customTime, setCustomTime] = useState(180)
  const portRef = useRef<SerialPort | null>(null)
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null)
  const terminalRef = useRef<HTMLDivElement>(null)

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setTerminalLog((prev) => [...prev, `[${timestamp}] ${message}`])
  }

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [terminalLog])

  const connectToSerial = async () => {
    if (!("serial" in navigator)) {
      addLog("ERROR: Web Serial API no soportada en este navegador")
      return
    }

    try {
      const port = await navigator.serial.requestPort()
      await port.open({ baudRate: 115200 })
      portRef.current = port
      setIsConnected(true)
      addLog("Conectado a ESP32 correctamente")
      startReading()
    } catch (error) {
      addLog(`ERROR: No se pudo conectar - ${error}`)
    }
  }

  const disconnectSerial = async () => {
    if (readerRef.current) {
      await readerRef.current.cancel()
      readerRef.current = null
    }
    if (portRef.current) {
      await portRef.current.close()
      portRef.current = null
    }
    setIsConnected(false)
    addLog("Desconectado de ESP32")
  }

  const startReading = async () => {
    if (!portRef.current || !portRef.current.readable) return

    const textDecoder = new TextDecoderStream()
    portRef.current.readable.pipeTo(textDecoder.writable)
    const reader = textDecoder.readable.getReader()
    readerRef.current = reader

    try {
      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        addLog(`RX: ${value.trim()}`)

        // Parse commands
        if (value.includes("GOAL:1")) {
          setGameData((prev) => ({ ...prev, score1: prev.score1 + 1 }))
          addLog("⚽ GOL para Jugador 1!")
        } else if (value.includes("GOAL:2")) {
          setGameData((prev) => ({ ...prev, score2: prev.score2 + 1 }))
          addLog("⚽ GOL para Jugador 2!")
        }
      }
    } catch (error) {
      addLog(`ERROR en lectura: ${error}`)
    }
  }

  const sendCommand = async (command: string) => {
    if (!portRef.current || !portRef.current.writable) {
      addLog("ERROR: Puerto no disponible para escritura")
      return
    }

    const writer = portRef.current.writable.getWriter()
    const encoder = new TextEncoder()
    await writer.write(encoder.encode(command + "\n"))
    writer.releaseLock()
    addLog(`TX: ${command}`)
  }

  const updateScore = (player: 1 | 2, delta: number) => {
    setGameData((prev) => ({
      ...prev,
      [`score${player}`]: Math.max(0, (prev[`score${player}` as keyof GameData] as number) + delta),
    }))
  }

  const resetScores = () => {
    setGameData((prev) => ({ ...prev, score1: 0, score2: 0 }))
    addLog("Marcadores reiniciados")
  }

  const updateTime = () => {
    setGameData((prev) => ({ ...prev, timeRemaining: customTime }))
    addLog(`Tiempo actualizado a ${customTime} segundos`)
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Settings className="w-8 h-8 text-accent-cyan" />
            <h1 className="text-4xl font-black text-white">PANEL DE ADMINISTRADOR</h1>
          </div>
          <Button onClick={onExit} variant="outline" className="border-neutral-700 hover:bg-neutral-800 bg-transparent">
            <X className="w-5 h-5 mr-2" />
            Salir
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Serial Connection */}
          <Card className="p-6 bg-neutral-900/80 border-neutral-800">
            <div className="flex items-center gap-3 mb-6">
              {isConnected ? <Wifi className="w-5 h-5 text-green-500" /> : <WifiOff className="w-5 h-5 text-red-500" />}
              <h2 className="text-xl font-bold text-white">Conexión Serial</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"} animate-pulse`} />
                <span className="text-neutral-400">{isConnected ? "Conectado al ESP32" : "Desconectado"}</span>
              </div>

              {!isConnected ? (
                <Button onClick={connectToSerial} className="w-full bg-accent-cyan hover:bg-accent-cyan/80">
                  Conectar al Puerto Serial
                </Button>
              ) : (
                <Button onClick={disconnectSerial} variant="destructive" className="w-full">
                  Desconectar
                </Button>
              )}

              <div className="pt-4 border-t border-neutral-800">
                <p className="text-sm text-neutral-500 mb-2">Comandos de prueba:</p>
                <div className="flex gap-2">
                  <Button
                    onClick={() => sendCommand("GOAL:1")}
                    disabled={!isConnected}
                    size="sm"
                    className="bg-accent-cyan/20 hover:bg-accent-cyan/30"
                  >
                    Test Gol 1
                  </Button>
                  <Button
                    onClick={() => sendCommand("GOAL:2")}
                    disabled={!isConnected}
                    size="sm"
                    className="bg-accent-magenta/20 hover:bg-accent-magenta/30"
                  >
                    Test Gol 2
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* Score Controls */}
          <Card className="p-6 bg-neutral-900/80 border-neutral-800">
            <h2 className="text-xl font-bold text-white mb-6">Control de Marcadores</h2>

            <div className="space-y-6">
              {/* Player 1 Controls */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-accent-cyan font-bold">{gameData.player1.name || "Jugador 1"}</span>
                  <span className="text-3xl font-black text-white tabular-nums">{gameData.score1}</span>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => updateScore(1, -1)} variant="outline" className="flex-1">
                    -1
                  </Button>
                  <Button onClick={() => updateScore(1, 1)} className="flex-1 bg-accent-cyan hover:bg-accent-cyan/80">
                    +1
                  </Button>
                </div>
              </div>

              {/* Player 2 Controls */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-accent-magenta font-bold">{gameData.player2.name || "Jugador 2"}</span>
                  <span className="text-3xl font-black text-white tabular-nums">{gameData.score2}</span>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => updateScore(2, -1)} variant="outline" className="flex-1">
                    -1
                  </Button>
                  <Button
                    onClick={() => updateScore(2, 1)}
                    className="flex-1 bg-accent-magenta hover:bg-accent-magenta/80"
                  >
                    +1
                  </Button>
                </div>
              </div>

              <Button onClick={resetScores} variant="outline" className="w-full bg-transparent">
                Reiniciar Marcadores
              </Button>
            </div>
          </Card>

          {/* Time Controls */}
          <Card className="p-6 bg-neutral-900/80 border-neutral-800">
            <h2 className="text-xl font-bold text-white mb-6">Control de Tiempo</h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-neutral-400 mb-2 block">
                  Tiempo actual: {Math.floor(gameData.timeRemaining / 60)}:
                  {(gameData.timeRemaining % 60).toString().padStart(2, "0")}
                </label>
              </div>

              <div className="flex gap-2">
                <Input
                  type="number"
                  value={customTime}
                  onChange={(e) => setCustomTime(Number.parseInt(e.target.value) || 0)}
                  placeholder="Segundos"
                  className="bg-neutral-950/50 border-neutral-700"
                />
                <Button onClick={updateTime} className="bg-accent-cyan hover:bg-accent-cyan/80">
                  Actualizar
                </Button>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setCustomTime(60)
                    setGameData((prev) => ({ ...prev, timeRemaining: 60 }))
                  }}
                  variant="outline"
                  size="sm"
                >
                  1 min
                </Button>
                <Button
                  onClick={() => {
                    setCustomTime(180)
                    setGameData((prev) => ({ ...prev, timeRemaining: 180 }))
                  }}
                  variant="outline"
                  size="sm"
                >
                  3 min
                </Button>
                <Button
                  onClick={() => {
                    setCustomTime(300)
                    setGameData((prev) => ({ ...prev, timeRemaining: 300 }))
                  }}
                  variant="outline"
                  size="sm"
                >
                  5 min
                </Button>
              </div>
            </div>
          </Card>

          {/* Terminal */}
          <Card className="p-6 bg-neutral-900/80 border-neutral-800 lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <TerminalIcon className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-bold text-white">Terminal</h2>
            </div>

            <div
              ref={terminalRef}
              className="bg-neutral-950 rounded-lg p-4 h-80 overflow-y-auto font-mono text-sm text-green-400 border border-neutral-800"
            >
              {terminalLog.length === 0 ? (
                <div className="text-neutral-600">Esperando actividad...</div>
              ) : (
                terminalLog.map((log, index) => (
                  <div key={index} className="mb-1">
                    {log}
                  </div>
                ))
              )}
            </div>

            <Button onClick={() => setTerminalLog([])} variant="outline" size="sm" className="mt-4">
              Limpiar Terminal
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

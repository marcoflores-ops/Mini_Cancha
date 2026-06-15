"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import type { GameData } from "@/app/page"

interface GameScreenProps {
  gameData: GameData
  setGameData: React.Dispatch<React.SetStateAction<GameData>>
  onGameEnd: () => void
}

export function GameScreen({ gameData, setGameData, onGameEnd }: GameScreenProps) {
  const [isConnected, setIsConnected] = useState(false)
  const portRef = useRef<SerialPort | null>(null)
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null)

  // Timer countdown
  useEffect(() => {
    if (gameData.timeRemaining <= 0) {
      onGameEnd()
      return
    }

    const timer = setInterval(() => {
      setGameData((prev) => ({
        ...prev,
        timeRemaining: Math.max(0, prev.timeRemaining - 1),
      }))
    }, 1000)

    return () => clearInterval(timer)
  }, [gameData.timeRemaining, onGameEnd, setGameData])

  // Connect to ESP32 on mount
  useEffect(() => {
    const connectToESP32 = async () => {
      if (!("serial" in navigator)) {
        console.log("[v0] Web Serial API not supported")
        return
      }

      try {
        // Try to get existing port
        const ports = await navigator.serial.getPorts()
        if (ports.length > 0) {
          portRef.current = ports[0]
          await portRef.current.open({ baudRate: 115200 })
          setIsConnected(true)
          startReading()
          console.log("[v0] Connected to existing ESP32 port")
        }
      } catch (error) {
        console.error("[v0] Error connecting to ESP32:", error)
      }
    }

    connectToESP32()

    return () => {
      if (readerRef.current) {
        readerRef.current.cancel()
      }
      if (portRef.current) {
        portRef.current.close()
      }
    }
  }, [])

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

        console.log("[v0] Received from ESP32:", value)

        // Parse commands: "GOAL:1" or "GOAL:2"
        if (value.includes("GOAL:1")) {
          setGameData((prev) => ({ ...prev, score1: prev.score1 + 1 }))
        } else if (value.includes("GOAL:2")) {
          setGameData((prev) => ({ ...prev, score2: prev.score2 + 1 }))
        }
      }
    } catch (error) {
      console.error("[v0] Error reading from ESP32:", error)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-cyan/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-magenta/5 rounded-full blur-3xl" />
      </div>

      {/* Connection status */}
      <div className="absolute top-8 right-8 flex items-center gap-2 bg-neutral-900/80 backdrop-blur-sm px-4 py-2 rounded-full border border-neutral-800">
        <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"} animate-pulse`} />
        <span className="text-sm text-neutral-400">{isConnected ? "ESP32 Conectado" : "Sin Conexión"}</span>
      </div>

      {/* Timer */}
      <div className="mb-16 relative z-10">
        <div className="text-8xl font-black text-white tracking-tighter tabular-nums">
          {formatTime(gameData.timeRemaining)}
        </div>
        <div className="h-2 bg-neutral-800 rounded-full mt-4 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent-cyan to-accent-magenta transition-all duration-1000"
            style={{ width: `${(gameData.timeRemaining / 180) * 100}%` }}
          />
        </div>
      </div>

      {/* Scoreboard */}
      <div className="grid grid-cols-3 gap-8 w-full max-w-6xl items-center relative z-10">
        {/* Player 1 */}
        <div className="flex flex-col items-center">
          <div className="w-full bg-accent-cyan/10 border-4 border-accent-cyan rounded-3xl p-8 text-center backdrop-blur-sm">
            <div className="text-accent-cyan text-xl font-bold uppercase tracking-wider mb-4">
              {gameData.player1.name}
            </div>
            <div className="text-9xl font-black text-white tabular-nums">{gameData.score1}</div>
          </div>
        </div>

        {/* VS Divider */}
        <div className="flex items-center justify-center">
          <div className="text-6xl font-black text-neutral-700">VS</div>
        </div>

        {/* Player 2 */}
        <div className="flex flex-col items-center">
          <div className="w-full bg-accent-magenta/10 border-4 border-accent-magenta rounded-3xl p-8 text-center backdrop-blur-sm">
            <div className="text-accent-magenta text-xl font-bold uppercase tracking-wider mb-4">
              {gameData.player2.name}
            </div>
            <div className="text-9xl font-black text-white tabular-nums">{gameData.score2}</div>
          </div>
        </div>
      </div>

      {/* Branding */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
        <div className="text-4xl font-black text-white/30 tracking-tight">MOCION</div>
        <div className="text-sm text-white/20">Experience Tech</div>
      </div>
    </div>
  )
}

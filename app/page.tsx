"use client"

import { useState, useEffect } from "react"
import { RegistrationScreen } from "@/components/registration-screen"
import { GameScreen } from "@/components/game-screen"
import { EndScreen } from "@/components/end-screen"
import { AdminPanel } from "@/components/admin-panel"

export type GameState = "registration" | "playing" | "ended" | "admin"

export interface Player {
  name: string
  color: "cyan" | "magenta"
}

export interface GameData {
  player1: Player
  player2: Player
  score1: number
  score2: number
  timeRemaining: number
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>("registration")
  const [previousState, setPreviousState] = useState<GameState>("registration")
  const [gameData, setGameData] = useState<GameData>({
    player1: { name: "", color: "cyan" },
    player2: { name: "", color: "magenta" },
    score1: 0,
    score2: 0,
    timeRemaining: 180, // 3 minutes default
  })

  // Admin secret key listener
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "A") {
        setPreviousState(gameState)
        setGameState("admin")
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [gameState])

  const handleStartGame = (player1Name: string, player2Name: string) => {
    setGameData({
      ...gameData,
      player1: { name: player1Name, color: "cyan" },
      player2: { name: player2Name, color: "magenta" },
      score1: 0,
      score2: 0,
    })
    setGameState("playing")
  }

  const handleGameEnd = () => {
    setGameState("ended")
  }

  const handlePlayAgain = () => {
    setGameState("registration")
  }

  const handleExitAdmin = () => {
    setGameState(previousState)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950">
      {gameState === "registration" && <RegistrationScreen onStartGame={handleStartGame} />}
      {gameState === "playing" && (
        <GameScreen gameData={gameData} setGameData={setGameData} onGameEnd={handleGameEnd} />
      )}
      {gameState === "ended" && <EndScreen gameData={gameData} onPlayAgain={handlePlayAgain} />}
      {gameState === "admin" && <AdminPanel gameData={gameData} setGameData={setGameData} onExit={handleExitAdmin} />}
    </main>
  )
}

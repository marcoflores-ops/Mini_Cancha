"use client"

import { Button } from "@/components/ui/button"
import type { GameData } from "@/app/page"
import { Trophy, Star } from "lucide-react"

interface EndScreenProps {
  gameData: GameData
  onPlayAgain: () => void
}

export function EndScreen({ gameData, onPlayAgain }: EndScreenProps) {
  const winner =
    gameData.score1 > gameData.score2 ? gameData.player1 : gameData.score1 < gameData.score2 ? gameData.player2 : null

  const isDraw = gameData.score1 === gameData.score2

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-cyan/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-magenta/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="text-center relative z-10 space-y-8">
        {/* Trophy icon */}
        {!isDraw && (
          <div className="flex justify-center mb-8 animate-bounce">
            <Trophy className={`w-32 h-32 ${winner?.color === "cyan" ? "text-accent-cyan" : "text-accent-magenta"}`} />
          </div>
        )}

        {/* Winner announcement */}
        {isDraw ? (
          <>
            <h1 className="text-7xl font-black text-white mb-4">EMPATE</h1>
            <p className="text-3xl text-neutral-400">Excelente partido!</p>
          </>
        ) : (
          <>
            <h1 className="text-5xl font-black text-white mb-4">GANADOR</h1>
            <div
              className={`text-8xl font-black mb-8 ${
                winner?.color === "cyan" ? "text-accent-cyan" : "text-accent-magenta"
              }`}
            >
              {winner?.name}
            </div>
          </>
        )}

        {/* Final score */}
        <div className="flex items-center justify-center gap-12 my-12">
          <div className="text-center">
            <div className="text-2xl text-accent-cyan font-bold mb-2">{gameData.player1.name}</div>
            <div className="text-7xl font-black text-white">{gameData.score1}</div>
          </div>
          <div className="text-5xl font-black text-neutral-700">-</div>
          <div className="text-center">
            <div className="text-2xl text-accent-magenta font-bold mb-2">{gameData.player2.name}</div>
            <div className="text-7xl font-black text-white">{gameData.score2}</div>
          </div>
        </div>

        {/* Thank you message */}
        <div className="bg-neutral-900/60 backdrop-blur-sm border border-neutral-800 rounded-3xl p-12 mt-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Star className="w-6 h-6 text-accent-cyan" />
            <h2 className="text-4xl font-black text-white">GRACIAS POR JUGAR</h2>
            <Star className="w-6 h-6 text-accent-magenta" />
          </div>
          <p className="text-xl text-neutral-400 mb-8">Esperamos que hayas disfrutado la experiencia</p>

          <Button
            onClick={onPlayAgain}
            className="h-16 px-12 text-xl font-black bg-gradient-to-r from-accent-cyan to-accent-magenta hover:opacity-90 transition-opacity"
          >
            JUGAR DE NUEVO
          </Button>
        </div>

        {/* Branding */}
        <div className="mt-12 text-center">
          <div className="text-3xl font-black text-white/30 tracking-tight">MOCION</div>
          <div className="text-sm text-white/20">Experience Tech</div>
        </div>
      </div>
    </div>
  )
}

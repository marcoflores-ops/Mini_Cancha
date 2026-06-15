"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

interface RegistrationScreenProps {
  onStartGame: (player1: string, player2: string) => void
}

export function RegistrationScreen({ onStartGame }: RegistrationScreenProps) {
  const [player1, setPlayer1] = useState("")
  const [player2, setPlayer2] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (player1.trim() && player2.trim()) {
      onStartGame(player1.trim(), player2.trim())
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <Card className="w-full max-w-2xl p-12 bg-neutral-900/80 backdrop-blur-xl border-neutral-800">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-black text-white mb-4 tracking-tight">MOCION</h1>
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-3 h-3 rounded-full bg-accent-cyan animate-pulse" />
            <p className="text-2xl text-neutral-400 font-medium">Experience Tech</p>
            <div className="w-3 h-3 rounded-full bg-accent-magenta animate-pulse" />
          </div>
          <p className="text-neutral-500 text-lg">2 vs 2 Arena Soccer</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-bold text-accent-cyan uppercase tracking-wider mb-2 block">
                Jugador 1
              </label>
              <Input
                type="text"
                value={player1}
                onChange={(e) => setPlayer1(e.target.value)}
                placeholder="Ingresa tu nombre"
                className="h-14 text-lg bg-neutral-950/50 border-accent-cyan/30 focus:border-accent-cyan text-white placeholder:text-neutral-600"
                required
              />
            </div>

            <div>
              <label className="text-sm font-bold text-accent-magenta uppercase tracking-wider mb-2 block">
                Jugador 2
              </label>
              <Input
                type="text"
                value={player2}
                onChange={(e) => setPlayer2(e.target.value)}
                placeholder="Ingresa tu nombre"
                className="h-14 text-lg bg-neutral-950/50 border-accent-magenta/30 focus:border-accent-magenta text-white placeholder:text-neutral-600"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-16 text-xl font-black bg-gradient-to-r from-accent-cyan to-accent-magenta hover:opacity-90 transition-opacity"
            disabled={!player1.trim() || !player2.trim()}
          >
            COMENZAR PARTIDO
          </Button>
        </form>

        <p className="text-center text-neutral-600 text-sm mt-8">
          Presiona Ctrl + Shift + A para acceder al panel de administrador
        </p>
      </Card>
    </div>
  )
}

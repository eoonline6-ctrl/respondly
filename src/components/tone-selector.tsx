"use client"

import * as React from "react"
import { Smile, Briefcase, AlertCircle, Shield } from "lucide-react"
import { cn } from "@/lib/utils"

export type Tone = "friendly" | "professional" | "apologetic" | "firm"

interface ToneOption {
  id: Tone
  label: string
  hint: string
  icon: React.ComponentType<{ className?: string }>
}

const tones: ToneOption[] = [
  { id: "friendly", label: "Friendly", hint: "warm & casual", icon: Smile },
  { id: "professional", label: "Professional", hint: "clear & confident", icon: Briefcase },
  { id: "apologetic", label: "Apologetic", hint: "empathetic & caring", icon: AlertCircle },
  { id: "firm", label: "Firm", hint: "direct & respectful", icon: Shield },
]

interface ToneSelectorProps {
  value: Tone
  onChange: (tone: Tone) => void
}

export function ToneSelector({ value, onChange }: ToneSelectorProps) {
  return (
    <div className="space-y-2.5">
      <label className="text-[13px] font-medium text-zinc-400">Tone</label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Select tone">
        {tones.map((tone) => {
          const Icon = tone.icon
          const isSelected = value === tone.id
          return (
            <button
              key={tone.id}
              onClick={() => onChange(tone.id)}
              aria-pressed={isSelected}
              className={cn(
                "group flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-all duration-150",
                isSelected
                  ? "border-indigo-500/40 bg-indigo-500/[0.08] text-indigo-300 ring-1 ring-inset ring-indigo-500/20"
                  : "border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800/40 hover:text-zinc-300"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 flex-shrink-0 transition-colors",
                  isSelected ? "text-indigo-400" : "text-zinc-500 group-hover:text-zinc-400"
                )}
              />
              <div className="flex flex-col">
                <span className="text-[13px] font-medium leading-tight">{tone.label}</span>
                <span className="text-[10px] text-zinc-600 leading-tight hidden sm:block">
                  {tone.hint}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

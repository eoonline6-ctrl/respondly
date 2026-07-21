"use client"

import * as React from "react"
import { MessageCircle, Instagram, Facebook, Mail } from "lucide-react"
import { cn } from "@/lib/utils"

export type Channel = "whatsapp" | "instagram" | "facebook" | "email"

interface ChannelOption {
  id: Channel
  label: string
  hint: string
  icon: React.ComponentType<{ className?: string }>
  activeColor: string
  activeRing: string
}

const channels: ChannelOption[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    hint: "casual, short",
    icon: MessageCircle,
    activeColor: "text-emerald-400",
    activeRing: "ring-emerald-500/20 border-emerald-500/40 bg-emerald-500/[0.08]",
  },
  {
    id: "instagram",
    label: "Instagram",
    hint: "friendly, visual",
    icon: Instagram,
    activeColor: "text-pink-400",
    activeRing: "ring-pink-500/20 border-pink-500/40 bg-pink-500/[0.08]",
  },
  {
    id: "facebook",
    label: "Facebook",
    hint: "professional",
    icon: Facebook,
    activeColor: "text-blue-400",
    activeRing: "ring-blue-500/20 border-blue-500/40 bg-blue-500/[0.08]",
  },
  {
    id: "email",
    label: "Email",
    hint: "formal, structured",
    icon: Mail,
    activeColor: "text-zinc-300",
    activeRing: "ring-zinc-400/20 border-zinc-400/40 bg-zinc-400/[0.08]",
  },
]

interface ChannelSelectorProps {
  value: Channel
  onChange: (channel: Channel) => void
}

export function ChannelSelector({ value, onChange }: ChannelSelectorProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline gap-2">
        <label className="text-[13px] font-medium text-zinc-400">Reply on</label>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Select reply channel">
        {channels.map((channel) => {
          const Icon = channel.icon
          const isSelected = value === channel.id
          return (
            <button
              key={channel.id}
              onClick={() => onChange(channel.id)}
              aria-pressed={isSelected}
              className={cn(
                "group flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-all duration-150",
                isSelected
                  ? cn("ring-1 ring-inset", channel.activeRing)
                  : "border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800/40 hover:text-zinc-300"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 flex-shrink-0 transition-colors",
                  isSelected
                    ? channel.activeColor
                    : "text-zinc-500 group-hover:text-zinc-400"
                )}
              />
              <div className="flex flex-col">
                <span
                  className={cn(
                    "text-[13px] font-medium transition-colors leading-tight",
                    isSelected ? "text-zinc-100" : ""
                  )}
                >
                  {channel.label}
                </span>
                <span className="text-[10px] text-zinc-600 leading-tight hidden sm:block">
                  {channel.hint}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

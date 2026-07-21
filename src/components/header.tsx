"use client"

import * as React from "react"
import { History, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HeaderProps {
  onHistoryClick?: () => void
}

export function Header({ onHistoryClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-xl supports-[backdrop-filter]:bg-zinc-950/60">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 ring-1 ring-indigo-500/20">
            <Zap className="h-4 w-4 text-indigo-400" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight">
            Respondly
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onHistoryClick}
            className="h-9 w-9 text-zinc-400 hover:text-zinc-200"
            aria-label="View reply history"
          >
            <History className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}

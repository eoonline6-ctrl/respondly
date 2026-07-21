"use client"

import * as React from "react"
import { X, Clock, MessageSquare, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface HistoryItem {
  id: string
  originalMessage: string
  replies: string[]
  tone: string
  channel: string
  timestamp: number
}

interface HistorySidebarProps {
  isOpen: boolean
  onClose: () => void
  history: HistoryItem[]
  onSelect: (item: HistoryItem) => void
  onClear: () => void
}

export function HistorySidebar({
  isOpen,
  onClose,
  history,
  onSelect,
  onClear,
}: HistorySidebarProps) {
  const [now, setNow] = React.useState(() => Date.now())
  const [confirmClear, setConfirmClear] = React.useState(false)
  const [prevIsOpen, setPrevIsOpen] = React.useState(isOpen)

  if (isOpen !== prevIsOpen) {
    if (!isOpen) {
      setConfirmClear(false)
    }
    setPrevIsOpen(isOpen)
  }

  React.useEffect(() => {
    if (!isOpen) return
    const interval = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(interval)
  }, [isOpen])

  const formatTime = (timestamp: number) => {
    const diff = Math.max(0, now - timestamp)
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal={isOpen}
        aria-label="Reply history"
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-full max-w-sm border-l border-zinc-800/50 bg-zinc-950 shadow-2xl transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/50">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-zinc-500" />
              <h2 className="text-[14px] font-semibold">History</h2>
              {history.length > 0 && (
                <span className="text-[11px] text-zinc-600 tabular-nums">
                  {history.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {history.length > 0 && (
                <>
                  {confirmClear ? (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          onClear()
                          setConfirmClear(false)
                        }}
                        className="h-7 text-[12px] text-red-400 hover:text-red-300"
                      >
                        Confirm
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmClear(false)}
                        className="h-7 text-[12px] text-zinc-500 hover:text-zinc-300"
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmClear(true)}
                      className="h-7 text-[12px] text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Clear
                    </Button>
                  )}
                </>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-7 w-7 text-zinc-500 hover:text-zinc-300"
                aria-label="Close history"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full px-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 mb-4">
                  <MessageSquare className="h-5 w-5 text-zinc-600" />
                </div>
                <p className="text-[13px] font-medium text-zinc-400">
                  No replies yet
                </p>
                <p className="text-[12px] text-zinc-600 mt-1 leading-relaxed">
                  Generated replies will appear here for quick access
                </p>
              </div>
            ) : (
              <div className="p-3 space-y-1">
                {history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onSelect(item)}
                    className="w-full text-left rounded-lg px-3 py-3 transition-colors duration-150 hover:bg-zinc-800/50 group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <p className="text-[13px] text-zinc-300 line-clamp-2 leading-relaxed">
                        {item.originalMessage}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-zinc-600 capitalize">
                        {item.tone}
                      </span>
                      <span className="text-zinc-700">·</span>
                      <span className="text-[11px] text-zinc-600 capitalize">
                        {item.channel}
                      </span>
                      <span className="text-zinc-700">·</span>
                      <span className="text-[11px] text-zinc-600">
                        {formatTime(item.timestamp)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

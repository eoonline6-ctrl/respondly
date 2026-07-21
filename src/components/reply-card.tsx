"use client"

import * as React from "react"
import { Copy, Check, RefreshCw, Pencil, X, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface ReplyCardProps {
  reply: string
  index: number
  tone: string
  channel: string
  onRegenerate: () => void
}

export function ReplyCard({
  reply,
  index,
  tone,
  channel,
  onRegenerate,
}: ReplyCardProps) {
  const [copied, setCopied] = React.useState(false)
  const [isEditing, setIsEditing] = React.useState(false)
  const [editedReply, setEditedReply] = React.useState(reply)
  const [prevReply, setPrevReply] = React.useState(reply)

  if (reply !== prevReply) {
    setEditedReply(reply)
    setPrevReply(reply)
    setIsEditing(false)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editedReply)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      const textarea = document.createElement("textarea")
      textarea.value = editedReply
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body.appendChild(textarea)
      textarea.select()
      try {
        document.execCommand("copy")
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      } catch {
        // silent fail
      }
      document.body.removeChild(textarea)
    }
  }

  const handleSave = () => {
    setIsEditing(false)
  }

  const handleCancel = React.useCallback(() => {
    setEditedReply(reply)
    setIsEditing(false)
  }, [reply])

  React.useEffect(() => {
    if (!isEditing) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        setEditedReply(reply)
        setIsEditing(false)
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isEditing, reply])

  const wordCount = editedReply.split(/\s+/).filter(Boolean).length

  return (
    <div
      className={cn(
        "group relative rounded-xl border border-zinc-800/80 bg-zinc-900/40 transition-all duration-200",
        "hover:border-zinc-700/80 hover:bg-zinc-900/60",
        isEditing && "border-zinc-700/80 bg-zinc-900/60",
        "animate-slide-up-fade opacity-0"
      )}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-medium text-zinc-300">
              Option {index + 1}
            </span>
            <span className="inline-flex items-center rounded-md bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-400 capitalize">
              {tone}
            </span>
            <span className="inline-flex items-center rounded-md bg-zinc-800/50 px-2 py-0.5 text-[11px] font-medium text-zinc-500 capitalize">
              {channel}
            </span>
          </div>
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            {!isEditing && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsEditing(true)}
                className="h-7 w-7 text-zinc-500 hover:text-zinc-300"
                aria-label="Edit reply"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onRegenerate}
              className="h-7 w-7 text-zinc-500 hover:text-zinc-300"
              aria-label="Regenerate reply"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-3">
            <Textarea
              value={editedReply}
              onChange={(e) => setEditedReply(e.target.value)}
              className="min-h-[100px] bg-zinc-950/50 border-zinc-700/80 text-[13px] leading-relaxed"
              autoFocus
            />
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={handleSave}
                className="h-8 bg-indigo-500 hover:bg-indigo-400 text-xs font-medium"
              >
                <Save className="h-3.5 w-3.5 mr-1.5" />
                Save
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCancel}
                className="h-8 text-zinc-400 hover:text-zinc-300 text-xs"
              >
                <X className="h-3.5 w-3.5 mr-1.5" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-[13px] text-zinc-300 leading-[1.7] whitespace-pre-wrap">
            {editedReply}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-zinc-800/40 pt-3">
          <div className="text-[11px] text-zinc-600 tabular-nums">
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </div>
          <button
            onClick={handleCopy}
            aria-live="polite"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all duration-150",
              copied
                ? "bg-emerald-500/10 text-emerald-400 animate-copy-flash"
                : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60"
            )}
            aria-label={copied ? "Copied to clipboard" : "Copy reply to clipboard"}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

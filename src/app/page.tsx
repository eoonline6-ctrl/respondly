"use client"

import * as React from "react"
import {
  Sparkles,
  Loader2,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CornerDownLeft,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Header } from "@/components/header"
import { ToneSelector, type Tone } from "@/components/tone-selector"
import { ChannelSelector, type Channel } from "@/components/channel-selector"
import { AdvancedOptions } from "@/components/advanced-options"
import { QuickTemplates } from "@/components/quick-templates"
import { ReplyCard } from "@/components/reply-card"
import {
  HistorySidebar,
  type HistoryItem,
} from "@/components/history-sidebar"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "respondly-history"
const MAX_HISTORY = 20
const MAX_CHARS = 2000

function friendlyError(raw: string): string {
  if (raw.includes("API key")) return "Service is not configured yet. Please try again later."
  if (raw.includes("Missing required")) return "Please enter a customer message and try again."
  if (raw.includes("Failed to generate")) return "Could not generate replies. Please try again."
  if (raw.includes("Failed to parse")) return "Received an unexpected response. Please try again."
  if (raw.includes("Internal server")) return "Something went wrong on our end. Please try again in a moment."
  if (raw.includes("Failed to fetch") || raw.includes("NetworkError")) return "Check your internet connection and try again."
  return "Something went wrong. Please try again."
}

export default function Home() {
  const [message, setMessage] = React.useState("")
  const [tone, setTone] = React.useState<Tone>("friendly")
  const [channel, setChannel] = React.useState<Channel>("whatsapp")
  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] = React.useState("")
  const [extraInstructions, setExtraInstructions] = React.useState("")
  const [replies, setReplies] = React.useState<string[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [hasGenerated, setHasGenerated] = React.useState(false)
  const [templateFlash, setTemplateFlash] = React.useState(false)
  const [history, setHistory] = React.useState<HistoryItem[]>(() => {
    if (typeof window === "undefined") return []
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })
  const [isHistoryOpen, setIsHistoryOpen] = React.useState(false)
  const [currentTone, setCurrentTone] = React.useState(tone)
  const [currentChannel, setCurrentChannel] = React.useState(channel)

  const resultsRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  const saveToHistory = React.useCallback(
    (
      originalMessage: string,
      generatedReplies: string[],
      usedTone: string,
      usedChannel: string
    ) => {
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        originalMessage,
        replies: generatedReplies,
        tone: usedTone,
        channel: usedChannel,
        timestamp: Date.now(),
      }

      setHistory((prev) => {
        const updatedHistory = [newItem, ...prev].slice(0, MAX_HISTORY)
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory))
        } catch (e) {
          console.error("Failed to save history:", e)
        }
        return updatedHistory
      })
    },
    []
  )

  const handleGenerate = React.useCallback(async () => {
    if (!message.trim()) {
      textareaRef.current?.focus()
      return
    }

    setIsLoading(true)
    setError(null)
    setReplies([])
    setHasGenerated(false)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: message.trim(),
          tone,
          channel,
          businessName: businessName.trim() || undefined,
          businessDescription: businessDescription.trim() || undefined,
          extraInstructions: extraInstructions.trim() || undefined,
        }),
        signal: controller.signal,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate replies")
      }

      setReplies(data.replies)
      setCurrentTone(tone)
      setCurrentChannel(channel)
      setHasGenerated(true)
      saveToHistory(message.trim(), data.replies, tone, channel)

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 100)
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Request timed out. The service may be slow right now — please try again.")
      } else {
        const raw = err instanceof Error ? err.message : "An unexpected error occurred"
        setError(friendlyError(raw))
      }
    } finally {
      clearTimeout(timeoutId)
      setIsLoading(false)
    }
  }, [message, tone, channel, businessName, businessDescription, extraInstructions, saveToHistory])

  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (isHistoryOpen) {
          setIsHistoryOpen(false)
          return
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault()
        if (!isLoading && message.trim()) {
          handleGenerate()
        }
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isLoading, message, handleGenerate, isHistoryOpen])

  const handleRegenerate = async () => {
    await handleGenerate()
  }

  const handleTemplateSelect = (templateMessage: string) => {
    setMessage(templateMessage)
    setTemplateFlash(true)
    setTimeout(() => setTemplateFlash(false), 600)
    textareaRef.current?.focus()
  }

  const handleHistorySelect = (item: HistoryItem) => {
    setMessage(item.originalMessage)
    setTone(item.tone as Tone)
    setChannel(item.channel as Channel)
    setReplies(item.replies)
    setCurrentTone(item.tone as Tone)
    setCurrentChannel(item.channel as Channel)
    setHasGenerated(true)
    setIsHistoryOpen(false)
  }

  const handleClearHistory = () => {
    setHistory([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (e) {
      console.error("Failed to clear history:", e)
    }
  }

  const handleNewMessage = () => {
    setReplies([])
    setHasGenerated(false)
    setError(null)
    textareaRef.current?.focus()
  }

  const charCount = message.length
  const isNearLimit = charCount > MAX_CHARS * 0.9
  const isOverLimit = charCount > MAX_CHARS

  return (
    <div className="min-h-screen flex flex-col">
      <Header onHistoryClick={() => setIsHistoryOpen(true)} />

      {isLoading && (
        <div className="fixed top-14 left-0 right-0 z-30 h-0.5">
          <div className="h-full bg-indigo-500/60 animate-shimmer" />
        </div>
      )}

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 sm:px-6 py-10 sm:py-16">
          <div className="space-y-8">
            <div className="space-y-3 animate-fade-in">
              <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] leading-tight">
                Turn any customer message
                <br />
                into a{" "}
                <span className="text-indigo-400">perfect reply</span>
              </h1>
              <p className="text-[15px] text-zinc-500 leading-relaxed max-w-lg">
                Paste a message, choose your tone, and get three
                professional reply options.
              </p>
            </div>

            <div className="space-y-5 animate-fade-in" style={{ animationDelay: "100ms" }}>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-zinc-400">
                    Customer message
                  </label>
                  <span
                    className={cn(
                      "text-[11px] tabular-nums transition-colors",
                      isOverLimit
                        ? "text-red-400"
                        : isNearLimit
                        ? "text-amber-400"
                        : "text-zinc-600"
                    )}
                  >
                    {charCount}/{MAX_CHARS}
                  </span>
                </div>
                <div className="relative">
                  <Textarea
                    ref={textareaRef}
                    placeholder="Paste the customer message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    className={cn(
                      "text-[14px] leading-relaxed pr-12 transition-colors",
                      templateFlash && "ring-2 ring-indigo-500/30 border-indigo-500/30"
                    )}
                    aria-label="Customer message"
                    aria-invalid={isOverLimit}
                  />
                  {message.trim() && !isLoading && (
                    <div className="absolute bottom-3 right-3 hidden sm:block">
                      <kbd className="inline-flex items-center gap-0.5 rounded-md border border-zinc-700/50 bg-zinc-800/50 px-1.5 py-0.5 text-[10px] text-zinc-500 font-mono">
                        ⌘
                        <span className="text-zinc-600">+</span>
                        <CornerDownLeft className="h-2.5 w-2.5" />
                      </kbd>
                    </div>
                  )}
                </div>
              </div>

              <ToneSelector value={tone} onChange={setTone} />

              <ChannelSelector value={channel} onChange={setChannel} />

              <QuickTemplates onSelect={handleTemplateSelect} />

              <AdvancedOptions
                businessName={businessName}
                onBusinessNameChange={setBusinessName}
                businessDescription={businessDescription}
                onBusinessDescriptionChange={setBusinessDescription}
                extraInstructions={extraInstructions}
                onExtraInstructionsChange={setExtraInstructions}
              />

              {error && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.06] p-3.5 text-[13px] text-red-400 animate-fade-in-scale">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p>{error}</p>
                  </div>
                  <button
                    onClick={() => setError(null)}
                    className="text-red-400/60 hover:text-red-400 transition-colors flex-shrink-0"
                    aria-label="Dismiss error"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              )}

              <Button
                onClick={handleGenerate}
                disabled={isLoading || !message.trim() || isOverLimit}
                size="lg"
                className="w-full h-11 text-[14px] font-medium group"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating replies...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2 transition-transform group-hover:scale-110" />
                    Generate replies
                    <ArrowRight className="h-4 w-4 ml-1 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                  </>
                )}
              </Button>
            </div>

            {isLoading && (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-3.5 w-14 rounded bg-zinc-800 animate-shimmer" />
                      <div className="h-3.5 w-16 rounded bg-zinc-800 animate-shimmer" />
                      <div className="h-3.5 w-14 rounded bg-zinc-800 animate-shimmer" />
                    </div>
                    <div className="space-y-2.5">
                      <div className="h-3.5 bg-zinc-800 rounded animate-shimmer w-full" />
                      <div className="h-3.5 bg-zinc-800 rounded animate-shimmer w-[85%]" />
                      <div className="h-3.5 bg-zinc-800 rounded animate-shimmer w-[60%]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {replies.length > 0 && !isLoading && (
              <div ref={resultsRef} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <h2 className="text-[14px] font-semibold text-zinc-200">
                      {replies.length} {replies.length === 1 ? "reply" : "replies"} generated
                    </h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleNewMessage}
                    className="text-[13px] text-zinc-500 hover:text-zinc-300 h-8"
                  >
                    Clear results
                  </Button>
                </div>
                <div className="space-y-3">
                  {replies.map((reply, index) => (
                    <ReplyCard
                      key={`${reply.substring(0, 20)}-${index}`}
                      reply={reply}
                      index={index}
                      tone={currentTone}
                      channel={currentChannel}
                      onRegenerate={handleRegenerate}
                    />
                  ))}
                </div>
              </div>
            )}

            {!isLoading && !hasGenerated && replies.length === 0 && (
              <div className="rounded-xl border border-dashed border-zinc-800/60 bg-zinc-900/20 py-16 text-center animate-fade-in">
                <Sparkles className="h-8 w-8 mx-auto text-zinc-700 mb-3" />
                <p className="text-[13px] text-zinc-500">
                  Your replies will appear here
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-zinc-800/30 py-5">
        <div className="mx-auto max-w-3xl px-5 sm:px-6 flex items-center justify-between">
          <p className="text-[12px] text-zinc-600">
            Respondly
          </p>
          <p className="text-[12px] text-zinc-700">
            AI-powered reply assistant
          </p>
        </div>
      </footer>

      <HistorySidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={handleHistorySelect}
        onClear={handleClearHistory}
      />
    </div>
  )
}

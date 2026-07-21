"use client"

import * as React from "react"
import { ChevronDown, Settings2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface AdvancedOptionsProps {
  businessName: string
  onBusinessNameChange: (value: string) => void
  businessDescription: string
  onBusinessDescriptionChange: (value: string) => void
  extraInstructions: string
  onExtraInstructionsChange: (value: string) => void
}

export function AdvancedOptions({
  businessName,
  onBusinessNameChange,
  businessDescription,
  onBusinessDescriptionChange,
  extraInstructions,
  onExtraInstructionsChange,
}: AdvancedOptionsProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [contentHeight, setContentHeight] = React.useState(0)
  const contentRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight)
    }
  }, [isExpanded])

  return (
    <div>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        className="flex items-center gap-2 text-[13px] font-medium text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        <Settings2 className="h-3.5 w-3.5" />
        <span>Advanced options</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-200",
            isExpanded && "rotate-180"
          )}
        />
      </button>

      <div
        className="overflow-hidden transition-all duration-300 ease-out"
        style={{
          maxHeight: isExpanded ? `${contentHeight}px` : "0px",
          opacity: isExpanded ? 1 : 0,
        }}
      >
        <div ref={contentRef} className="grid gap-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="businessName" className="text-[12px] text-zinc-500 font-medium">
                Business Name
              </label>
              <Input
                id="businessName"
                placeholder="Acme Corp"
                value={businessName}
                onChange={(e) => onBusinessNameChange(e.target.value)}
                className="h-9 bg-zinc-900/40 border-zinc-800/80 text-[13px]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="businessDescription"
                className="text-[12px] text-zinc-500 font-medium"
              >
                What you sell
              </label>
              <Input
                id="businessDescription"
                placeholder="Handmade leather goods"
                value={businessDescription}
                onChange={(e) => onBusinessDescriptionChange(e.target.value)}
                className="h-9 bg-zinc-900/40 border-zinc-800/80 text-[13px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="extraInstructions"
              className="text-[12px] text-zinc-500 font-medium"
            >
              Extra instructions
            </label>
            <Textarea
              id="extraInstructions"
              placeholder="e.g., Always mention our 30-day return policy"
              value={extraInstructions}
              onChange={(e) => onExtraInstructionsChange(e.target.value)}
              rows={2}
              className="bg-zinc-900/40 border-zinc-800/80 text-[13px] min-h-[60px]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

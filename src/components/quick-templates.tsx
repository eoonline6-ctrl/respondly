"use client"

import * as React from "react"
import {
  RotateCcw,
  Truck,
  DollarSign,
  Package,
  HelpCircle,
  Star,
  AlertTriangle,
  Calendar,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface Template {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  message: string
}

const templates: Template[] = [
  {
    id: "refund",
    label: "Refund Request",
    icon: RotateCcw,
    message: "I'd like to request a refund for my recent purchase. The product didn't meet my expectations.",
  },
  {
    id: "shipping-delay",
    label: "Shipping Delay",
    icon: Truck,
    message: "My order was supposed to arrive last week but I still haven't received it. Can you check the status?",
  },
  {
    id: "price-complaint",
    label: "Price Complaint",
    icon: DollarSign,
    message: "I think the price I was charged is incorrect. It's higher than what was advertised.",
  },
  {
    id: "wrong-item",
    label: "Wrong Item",
    icon: Package,
    message: "I received a different item than what I ordered. This isn't what I purchased.",
  },
  {
    id: "product-inquiry",
    label: "Product Inquiry",
    icon: HelpCircle,
    message: "I'm interested in your product but have a few questions before I buy. Is this the right fit for my needs?",
  },
  {
    id: "positive-review",
    label: "Positive Review",
    icon: Star,
    message: "I wanted to let you know that I absolutely love your product! It's been exactly what I needed.",
  },
  {
    id: "negative-review",
    label: "Negative Review",
    icon: AlertTriangle,
    message: "I'm really disappointed with my experience. The product quality was not what I expected for the price.",
  },
  {
    id: "cancellation",
    label: "Cancellation",
    icon: Calendar,
    message: "I need to cancel my upcoming appointment. Something urgent came up and I can't make it.",
  },
]

interface QuickTemplatesProps {
  onSelect: (message: string) => void
}

export function QuickTemplates({ onSelect }: QuickTemplatesProps) {
  const [showAll, setShowAll] = React.useState(false)
  const displayedTemplates = showAll ? templates : templates.slice(0, 4)

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-[13px] font-medium text-zinc-400">
          Quick Start
        </label>
        <button
          onClick={() => setShowAll(!showAll)}
          aria-expanded={showAll}
          className="flex items-center gap-1 text-[12px] text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          {showAll ? "Show less" : "All templates"}
          <ChevronDown
            className={cn(
              "h-3 w-3 transition-transform",
              showAll && "rotate-180"
            )}
          />
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {displayedTemplates.map((template) => {
          const Icon = template.icon
          return (
            <button
              key={template.id}
              onClick={() => onSelect(template.message)}
              className="group inline-flex items-center gap-1.5 rounded-md border border-zinc-800/60 bg-zinc-900/30 px-2.5 py-1.5 text-[12px] text-zinc-500 transition-all duration-150 hover:border-zinc-700 hover:bg-zinc-800/40 hover:text-zinc-300"
            >
              <Icon className="h-3 w-3" />
              <span>{template.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

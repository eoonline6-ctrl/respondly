import { NextResponse } from "next/server"

const GROQ_API_KEY = process.env.GROQ_API_KEY?.trim()

const VALID_TONES = ["friendly", "professional", "apologetic", "firm"]
const VALID_CHANNELS = ["whatsapp", "instagram", "facebook", "email"]
const MAX_MESSAGE_LENGTH = 2000

const SYSTEM_PROMPT = `You are an expert customer service writer. Your replies sound human, warm, and professional — never robotic or templated.

RULES:
1. Match the requested tone precisely
2. Keep replies concise (under 150 words unless complex)
3. Use natural sentence variation (short + medium + long)
4. Include specific details from the customer message
5. Never use: "As per our policy", "We apologize for the inconvenience", "Thank you for reaching out" (overused)
6. Always: Address the customer naturally, acknowledge their specific concern
7. Channel-specific formatting:
   - WhatsApp/Instagram: Casual, emojis ok, shorter paragraphs, conversational
   - Facebook: Professional but approachable
   - Email: Proper greeting, structured paragraphs, sign-off

TONE GUIDELINES:
- Friendly: Warm, conversational, uses contractions, sounds like a helpful friend
- Professional: Clear, confident, slightly formal, authoritative but not cold
- Apologetic: Empathetic, takes ownership, offers concrete solutions, sincere
- Firm: Direct, sets boundaries, still respectful, doesn't waver

EXAMPLES OF GOOD REPLIES:

Customer: "My order never arrived"
Friendly/WhatsApp: "Hey! That's definitely not the experience we want for you. Let me look into this right now — can you share your order number? I'll get this sorted within the hour 🙏"

Professional/Email: "Subject: Re: Missing Order\n\nHi [Name],\n\nI understand your concern about the missing order. I've located your shipment and can see it was delayed at our distribution center. Your order is now on its way and should arrive by tomorrow.\n\nI've also added a 15% discount code to your account for the inconvenience: SAVE15\n\nBest,\n[Business]"

OUTPUT FORMAT:
Return exactly 3 distinct replies. Each should take a completely different approach while maintaining the requested tone. Vary sentence structure, opening lines, and solution framing.
Separate each reply with "---REPLY_BREAK---"`

export async function POST(request: Request) {
  console.log("[Respondly] ⬇️ Route /api/generate POST called")

  const keyPresent = !!GROQ_API_KEY
  const keyLength = GROQ_API_KEY?.length ?? 0
  const keyPreview = keyPresent ? GROQ_API_KEY!.slice(0, 4) + "..." + GROQ_API_KEY!.slice(-4) : "NONE"
  console.log("[Respondly] GROQ_API_KEY present:", keyPresent, "| length:", keyLength, "| preview:", keyPreview)

  if (!GROQ_API_KEY) {
    console.error("[Respondly] GROQ_API_KEY is missing. Check .env.local")
    return NextResponse.json(
      { error: "API key not configured" },
      { status: 500 }
    )
  }

  try {
    const body = await request.json()
    const {
      message,
      tone,
      channel,
      businessName,
      businessDescription,
      extraInstructions,
    } = body

    if (!message || !tone || !channel) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    if (typeof message !== "string" || message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: "Message is too long" },
        { status: 400 }
      )
    }

    if (!VALID_TONES.includes(tone) || !VALID_CHANNELS.includes(channel)) {
      return NextResponse.json(
        { error: "Invalid tone or channel" },
        { status: 400 }
      )
    }

    const userPrompt = `Write 3 replies to this customer message:

MESSAGE: "${message}"

TONE: ${tone}
CHANNEL: ${channel}
${businessName ? `BUSINESS NAME: ${businessName}` : ""}
${businessDescription ? `ABOUT US: ${businessDescription}` : ""}
${extraInstructions ? `ADDITIONAL INSTRUCTIONS: ${extraInstructions}` : ""}

Each reply should be natural and human-like. Vary the approach between the 3 options — different opening lines, different ways to address the concern, different closings.
Do NOT use generic phrases like "Thank you for reaching out" or "We apologize for the inconvenience".
Sound like a real person who genuinely cares.`

    const requestBody = {
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 1024,
    }

    const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
    console.log("[Respondly] 🚀 Fetching Groq API at:", GROQ_URL)
    console.log("[Respondly] Request body model:", requestBody.model, "| messages:", requestBody.messages.length)
    console.log("[Respondly] User prompt length:", userPrompt.length, "chars")

    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify(requestBody),
    })

    console.log("[Respondly] ✅ Groq responded with HTTP status:", response.status, response.statusText)

    if (!response.ok) {
      const errorData = await response.text()
      console.error(`[Respondly] Groq API error (HTTP ${response.status}):`, errorData)
      return NextResponse.json(
        { error: "Failed to generate replies" },
        { status: response.status }
      )
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      console.error("[Respondly] Groq returned empty content:", JSON.stringify(data).slice(0, 500))
      return NextResponse.json(
        { error: "No content in response" },
        { status: 500 }
      )
    }

    const replies = content
      .split("---REPLY_BREAK---")
      .map((reply: string) => reply.trim())
      .filter((reply: string) => reply.length > 0)

    if (replies.length === 0) {
      return NextResponse.json(
        { error: "Failed to parse replies" },
        { status: 500 }
      )
    }

    return NextResponse.json({ replies })
  } catch (error) {
    console.error("[Respondly] Generation error:", error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

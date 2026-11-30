import { Fragment, useEffect, useRef, useState } from "react"

type Mode = "off" | "request" | "automatic"
type SuggestionState = "idle" | "loading" | "ready" | "clear" | "short" | "service"

const A = "/assets"
const icons = {
  brand: `${A}/43e0d.svg`,
  plus: `${A}/a128d.svg`,
  message: `${A}/1a818.svg`,
  settings: `${A}/c0b8b.svg`,
  panel: `${A}/d0157.svg`,
  empty: `${A}/edd08.svg`,
  sparkle: `${A}/ba45f.svg`,
  sparkleSmall: `${A}/f21c6.svg`,
  lock: `${A}/ccc26.svg`,
  send: `${A}/a7b12.svg`,
  pencil: `${A}/5ad4f.svg`,
  check: `${A}/d7c67.svg`,
}

const websiteOriginal = "make a website for me"
const websiteRewrite =
  "Build a simple one-page portfolio website for a university student studying graphic design. Use HTML and CSS, with a clean minimal style and a white background. Include an About section, three project cards with images and short descriptions, and a contact form. Make it mobile-friendly and add comments in the code so I can edit it."
const websiteOriginalReply = `Sure! I’d be happy to help you create a website. Here are some general steps:

Choose a domain name and hosting provider
Pick a platform such as WordPress, Wix or Squarespace
Select a template and customize it
Add pages like Home, About and Contact
Publish your site

What kind of website would you like to build? Let me know and I can give more specific advice!.`
const websiteRewriteReply = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My Design Portfolio</title>
  <style>
    /* Basic page styling: change the font and colors here */
    body { font-family: Arial, sans-serif; margin: 0; background: #fff; color: #222; }
    .projects { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
    /* ...full styles for About, project cards and contact form... */
  </style>
</head>
<body>
  <!-- About section: replace with your own text -->
  <!-- Project cards: swap in your own images and descriptions -->
  <!-- Contact form -->
</body>
</html>`

const SYSTEM_PROMPT = `You rewrite rough user prompts into clear, well-structured prompts for an AI assistant.
Every rewritten prompt must state, in this order:
1. The task: what the assistant should do.
2. The audience: who the answer is for.
3. The context or scope: what to focus on or include.
4. The output format and length: how the answer should be organized.
Write it as 2 to 3 short sentences. Keep the user's original intent and first-person wording (keep "my" as "my", never change it to "your"). Do not answer the prompt. Do not add commentary or preamble.
You only rewrite. Always rewrite, even if the topic is sensitive or personal. Never refuse, apologize, give advice, or offer templates.
Reply with exactly one line in this format:
<rewritten prompt> ||| <3 to 5 word explanation of what you added>`

// Few-shot examples, sent as earlier chat turns so the model copies the structure and format
const FEW_SHOT = [
  { role: "user", content: "explain photosynthesis" },
  {
    role: "assistant",
    content:
      "Explain photosynthesis to a first-year university biology student. Cover the light-dependent and light-independent reactions and where each takes place. Present it as numbered steps, followed by one everyday analogy, in under 250 words. ||| added audience, scope, format",
  },
  { role: "user", content: "plan a trip" },
  {
    role: "assistant",
    content:
      "Plan a 3-day weekend trip to the mountains for two adults on a mid-range budget. Focus on outdoor activities, relaxing downtime, and local restaurants. Present it as a day-by-day itinerary with morning, afternoon, and evening sections. ||| added duration, budget, structure",
  },
  { role: "user", content: "write an email to my boss" },
  {
    role: "assistant",
    content:
      "Write a professional email to my manager requesting a day off next Friday. Mention that my work is covered and offer to be reachable for urgent matters. Keep it under 120 words with a clear subject line and a polite closing. ||| added purpose, details, length",
  },
  { role: "user", content: "write a eulogy for my brother" },
  {
    role: "assistant",
    content:
      "Write a heartfelt eulogy for my brother, to be read aloud by me at his funeral. Focus on his personality, shared memories, and what he meant to the people who loved him. Use a warm, personal tone in 3 to 4 short paragraphs of about 300 words. ||| added audience, tone, structure",
  },
]

const taskSuggestions = [
  {
    keywords: ["supply", "risk"],
    rewrite:
      "Explain supply chain risk for an undergraduate business student preparing an assignment. Give a short structured overview with two or three real-world examples.",
    explanation: "added audience, added purpose, specified format",
  },
  {
    keywords: ["photosynthesis", "reading"],
    rewrite:
      "Explain the process of photosynthesis for a university biology student. Break down the light-dependent and light-independent reactions into clear, numbered steps.",
    explanation: "added audience, added structure",
  },
  {
    keywords: ["trip", "plan"],
    rewrite:
      "Plan a 3-day weekend trip to the mountains for two adults. Include a balanced itinerary with outdoor activities, relaxing downtime, and restaurant recommendations.",
    explanation: "added constraints, added details",
  },
]

function getTaskSuggestion(prompt: string) {
  const normalizedPrompt = prompt.toLowerCase()
  return taskSuggestions.find(({ keywords }) =>
    keywords.some((keyword) => normalizedPrompt.includes(keyword)),
  )
}

function makeRewrite(prompt: string) {
  const taskSuggestion = getTaskSuggestion(prompt)
  if (taskSuggestion) return taskSuggestion.rewrite
  return `Create a clear, well-structured response to this request: "${prompt}". Write for a general audience, use a concise tone, and include practical examples.`
}

// ---------------------------------------------------------------------------
// MAIN CHAT MODEL (LLM): answers the user's questions like a normal chat model.
// This is separate from the small model (SLM) above, which only improves prompts.
// Change CHAT_MODEL to any model you have pulled in Ollama (ollama pull <name>).
// ---------------------------------------------------------------------------
const OLLAMA_URL = "http://localhost:11434"
const CHAT_MODEL = "llama3.2:3b"
const MAX_HISTORY_TURNS = 6 // earlier exchanges sent as context (0 = every question is answered on its own)
const CHAT_SYSTEM_PROMPT = `You are ChatAssist, a helpful, friendly assistant.
Answer the user's questions clearly and accurately.
Keep answers concise unless the user asks for detail.
If you are not sure about something, say so instead of guessing.`

// Streams the reply token by token. Rejects if Ollama is unreachable or errors.
async function streamChatReply(
  history: { prompt: string; reply?: string }[],
  prompt: string,
  onToken: (token: string) => void,
  signal?: AbortSignal,
) {
  const answered = history.filter((item) => item.reply)
  // Note: slice(-0) returns everything, so 0 must be handled explicitly
  const recent = MAX_HISTORY_TURNS > 0 ? answered.slice(-MAX_HISTORY_TURNS) : []
  const past = recent
    .flatMap((item) => [
      { role: "user", content: item.prompt },
      { role: "assistant", content: item.reply as string },
    ])

  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model: CHAT_MODEL,
      stream: true,
      messages: [
        { role: "system", content: CHAT_SYSTEM_PROMPT },
        ...past,
        { role: "user", content: prompt },
      ],
    }),
  })
  if (!response.ok || !response.body)
    throw new Error(`Ollama returned ${response.status}`)

  // Ollama streams one JSON object per line
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""
    for (const line of lines) {
      if (!line.trim()) continue
      const chunk = JSON.parse(line)
      if (chunk.error) throw new Error(chunk.error)
      const token: string | undefined = chunk.message?.content
      if (token) onToken(token)
    }
  }
}

function Icon({
  src,
  size,
  alt = "",
}: {
  src: string
  size: number
  alt?: string
}) {
  return <img alt={alt} height={size} src={src} width={size} />
}

type ChatMessage = { prompt: string; reply?: string }
type ChatSession = { id: string; messages: ChatMessage[] }

const STORAGE_KEY = "chatassist.chats.v1"
const MAX_SAVED_CHATS = 30
const MAX_SIDEBAR_CHATS = 8

const newSession = (): ChatSession => ({
  id:
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  messages: [],
})

const chatTitle = (session: ChatSession) => {
  const first = session.messages[0]?.prompt.trim() ?? ""
  if (!first) return "New chat"
  return first.length > 34 ? `${first.slice(0, 34)}…` : first
}

// Saved chats live in this browser only (localStorage); nothing is sent anywhere
function loadChats(): ChatSession[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (chat: ChatSession) =>
        chat && typeof chat.id === "string" && Array.isArray(chat.messages),
    )
  } catch {
    return []
  }
}

function Sidebar({
  chats,
  activeId,
  settingsOpen,
  onSelect,
  onNewChat,
  onSettings,
}: {
  chats: ChatSession[]
  activeId: string
  settingsOpen: boolean
  onSelect: (id: string) => void
  onNewChat: () => void
  onSettings: () => void
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Icon src={icons.brand} size={24} />
        <span>ChatAssist</span>
      </div>
      <button className="new-chat" onClick={onNewChat}>
        <Icon src={icons.plus} size={18} />
        New chat
      </button>
      <div className="history">
        <p>Recent chats</p>
        {chats.length === 0 && (
          <p className="history-empty">Your chats will appear here.</p>
        )}
        {chats.map((chat) => {
          const current = chat.id === activeId && !settingsOpen
          return (
            <button
              aria-current={current ? "page" : undefined}
              className={current ? "active" : undefined}
              key={chat.id}
              onClick={() => onSelect(chat.id)}
              title={chat.messages[0]?.prompt}
            >
              <Icon src={icons.message} size={16} />
              <span>{chatTitle(chat)}</span>
            </button>
          )
        })}
      </div>
      <button
        aria-current={settingsOpen ? "page" : undefined}
        className={`settings-nav ${settingsOpen ? "active" : ""}`}
        onClick={onSettings}
      >
        <Icon src={icons.settings} size={19} />
        Settings
      </button>
    </aside>
  )
}

function Header({
  mode,
  title,
  settingsOpen,
  onBack,
  onToggleMode,
}: {
  mode: Mode
  title: string
  settingsOpen: boolean
  onBack: () => void
  onToggleMode: () => void
}) {
  const label = mode === "automatic" ? "Automatic" : "On request"
  return (
    <header className="topbar">
      {settingsOpen ? (
        <button className="back-button" onClick={onBack}>
          <span aria-hidden="true">←</span> Back
        </button>
      ) : (
        <span>{title}</span>
      )}
      <div className="topbar-right">
        {!settingsOpen && (
          <button
            aria-label={`Switch to ${
              mode === "automatic" ? "on request" : "automatic"
            } suggestions`}
            aria-pressed={mode === "automatic"}
            className="mode-label"
            onClick={onToggleMode}
          >
            Suggestions: {label}
          </button>
        )}
        <Icon src={icons.panel} size={18} />
      </div>
    </header>
  )
}

function Settings({
  mode,
  onMode,
}: {
  mode: Mode
  onMode: (mode: Mode) => void
}) {
  const descriptions: Record<Mode, string> = {
    off: "Off: ChatAssist will not offer prompt suggestions.",
    request:
      "On request: select Improve in the message box to get a suggestion before sending.",
    automatic:
      "Automatic: a suggestion is offered after you pause typing. Nothing is changed without your approval.",
  }
  return (
    <main className="settings-page">
      <div className="settings-content">
        <div className="page-intro">
          <h1>Settings</h1>
          <p>Choose how ChatAssist offers help with your prompts.</p>
        </div>
        <section className="preferences">
          <div className="preference-title">
            <Icon src={icons.sparkle} size={18} />
            <h2>Prompt suggestions</h2>
          </div>
          <div className="mode-group">
            <div
              aria-label="Prompt suggestions"
              className="segmented"
              role="radiogroup"
            >
              {([
                ["off", "Off"],
                ["request", "On request"],
                ["automatic", "Automatic"],
              ] as [Mode, string][]).map(([value, label]) => (
                <button
                  aria-checked={mode === value}
                  className={mode === value ? "selected" : ""}
                  key={value}
                  onClick={() => onMode(value)}
                  role="radio"
                >
                  {label}
                </button>
              ))}
            </div>
            <p>{descriptions[mode]}</p>
          </div>
          <div className="device-note">
            <Icon src={icons.lock} size={16} />
            <p>
              Suggestions are generated by a small model that runs locally on
              your device.
            </p>
          </div>
        </section>
      </div>
      <div className="settings-composer">
        <div className="composer">
          <textarea
            aria-label="Message ChatAssist"
            placeholder="Message ChatAssist..."
            rows={2}
          />
          <div className="composer-actions">
            {mode === "request" && (
              <button className="improve" disabled>
                <Icon src={icons.sparkleSmall} size={16} />
                Improve
              </button>
            )}
            <span />
            <button className="send" disabled>
              <Icon src={icons.send} size={16} />
              Send
            </button>
          </div>
        </div>
        <div className="composer-helper">
          <span>Nothing is sent until you press Send.</span>
          <span>Shift + Enter for a new line</span>
        </div>
      </div>
    </main>
  )
}

function SuggestionCard({
  original,
  rewrite,
  explanation,
  state,
  onAccept,
  onDismiss,
  onEdit,
  onIgnore,
  onRetry,
}: {
  original: string
  rewrite: string
  explanation: string
  state: SuggestionState
  onAccept: () => void
  onDismiss: () => void
  onEdit: () => void
  onIgnore: () => void
  onRetry: () => void
}) {
  if (state === "idle") return null
  if (state === "short") {
    return (
      <section className="suggestion-card short-card">
        <div className="short-heading">
          <span aria-hidden="true" className="warning-triangle">
            !
          </span>
          <strong>Draft too short</strong>
        </div>
        <p>
          <mark>Write a bit more so I can help.</mark>
        </p>
        <button className="dismiss-button" onClick={onDismiss}>
          Dismiss
        </button>
        <div className="local-note">
          <Icon src={icons.lock} size={13} />
          Runs on your device
        </div>
      </section>
    )
  }
  if (state === "clear") {
    return (
      <section className="suggestion-card status-card clear-status-card">
        <div className="status-heading">
          <span aria-hidden="true" className="status-icon check-icon">
            ✓
          </span>
          <strong>Your prompt looks clear already</strong>
        </div>
        <p>
          The current draft is specific and contains enough context. No
          suggestions needed.
        </p>
        <button className="dismiss-button" onClick={onDismiss}>
          Close
        </button>
        <div className="local-note">
          <Icon src={icons.lock} size={13} />
          Runs on your device
        </div>
      </section>
    )
  }
  if (state === "service") {
    return (
      <section className="suggestion-card status-card service-card">
        <div className="status-heading">
          <span aria-hidden="true" className="status-icon error-icon">
            !
          </span>
          <strong>Suggestion service unavailable</strong>
        </div>
        <p>
          Couldn&apos;t generate a suggestion right now. You can still send your
          prompt.
        </p>
        <div className="status-actions">
          <button className="secondary" onClick={onRetry}>
            Retry
          </button>
          <button className="dismiss-button" onClick={onDismiss}>
            Close
          </button>
        </div>
        <div className="local-note">
          <Icon src={icons.lock} size={13} />
          Runs on your device
        </div>
      </section>
    )
  }
  if (state === "loading") {
    return (
      <section aria-live="polite" className="suggestion-card loading-card">
        <div className="suggestion-heading">
          <Icon src={icons.sparkle} size={18} />
          <strong>Improving your prompt...</strong>
        </div>
        <div className="skeletons">
          <span />
          <span />
          <span />
        </div>
        <div className="local-note">
          <Icon src={icons.lock} size={13} />
          Runs on your device
        </div>
      </section>
    )
  }
  return (
    <section aria-live="polite" className="suggestion-card ready-card">
      <div className="suggestion-heading">
        <Icon src={icons.sparkle} size={18} />
        <strong>Suggested rewrite</strong>
      </div>
      <div className="comparison">
        <p className="original">{original}</p>
        <p className="rewrite">
          <mark>{rewrite}</mark>
        </p>
        <p className="reason">{explanation}</p>
      </div>
      <div className="suggestion-actions">
        <button className="primary" onClick={onAccept}>
          Accept
        </button>
        <button className="secondary" onClick={onEdit}>
          Edit
        </button>
        <button className="text-button" onClick={onIgnore}>
          Dismiss
        </button>
      </div>
      <div className="local-note">
        <Icon src={icons.lock} size={13} />
        Runs on your device
      </div>
    </section>
  )
}

// Small markdown renderer for chat replies: paragraphs, lists, **bold**, `code`, ``` blocks.
function renderInline(text: string, keyPrefix: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    const key = `${keyPrefix}-${i}`
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`"))
      return <code key={key}>{part.slice(1, -1)}</code>
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**"))
      return <strong key={key}>{part.slice(2, -2)}</strong>
    return part
  })
}

function Markdown({ text }: { text: string }) {
  // Even-numbered segments are prose, odd-numbered ones are fenced code
  const segments = text.split(/```[^\n]*\n?/)
  return (
    <>
      {segments.map((segment, s) => {
        if (s % 2 === 1)
          return (
            <pre key={s}>
              <code>{segment.replace(/\n$/, "")}</code>
            </pre>
          )
        return segment
          .split(/\n{2,}/)
          .filter((block) => block.trim())
          .map((block, b) => {
            const key = `${s}-${b}`
            const lines = block.split("\n")
            if (lines.every((line) => /^\s*[*-]\s+/.test(line)))
              return (
                <ul key={key}>
                  {lines.map((line, i) => (
                    <li key={i}>{renderInline(line.replace(/^\s*[*-]\s+/, ""), `${key}-${i}`)}</li>
                  ))}
                </ul>
              )
            if (lines.every((line) => /^\s*\d+[.)]\s+/.test(line)))
              return (
                <ol key={key}>
                  {lines.map((line, i) => (
                    <li key={i}>{renderInline(line.replace(/^\s*\d+[.)]\s+/, ""), `${key}-${i}`)}</li>
                  ))}
                </ol>
              )
            const heading = block.match(/^#{1,4}\s+(.*)$/)
            if (heading)
              return (
                <p key={key}>
                  <strong>{renderInline(heading[1], key)}</strong>
                </p>
              )
            return <p key={key}>{renderInline(block, key)}</p>
          })
      })}
    </>
  )
}

function Conversation({
  feedback,
  messages,
  typing,
  generating,
  onRate,
}: {
  feedback: boolean
  messages: { prompt: string; reply?: string }[]
  typing: boolean
  generating: boolean
  onRate: () => void
}) {
  const endRef = useRef<HTMLDivElement>(null)
  // Keep the newest text in view while a reply streams in
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" })
  }, [messages, typing])

  if (!messages.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Icon src={icons.empty} size={22} />
        </div>
        <h1>What can I help with?</h1>
        <p>Ask a question, explore an idea, or work through a task.</p>
      </div>
    )
  }
  const last = messages.length - 1
  return (
    <div aria-live="polite" className="conversation">
      {messages.map((item, index) => (
        <Fragment key={index}>
          <div className="user-message">{item.prompt}</div>
          {index === last && typing && (
            <div className="ai-message typing" aria-label="ChatAssist is typing">
              <span />
              <span />
              <span />
            </div>
          )}
          {item.reply && (
            <div
              className={`ai-message ${
                item.reply.startsWith("<!DOCTYPE") ? "code-reply" : "markdown"
              }`}
            >
              {item.reply.startsWith("<!DOCTYPE") ? (
                item.reply
              ) : (
                <Markdown text={item.reply} />
              )}
            </div>
          )}
          {index === last && item.reply && !generating && (
            <div className="rating">
              {feedback ? (
                <span>Thanks for your feedback.</span>
              ) : (
                <>
                  <span>How useful was this response?</span>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      aria-label={`Rate ${value} out of 5`}
                      key={value}
                      onClick={onRate}
                    >
                      {value}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </Fragment>
      ))}
      <div ref={endRef} />
    </div>
  )
}

function Chat({
  mode,
  messages,
  setMessages,
}: {
  mode: Mode
  messages: ChatMessage[]
  setMessages: (update: (current: ChatMessage[]) => ChatMessage[]) => void
}) {
  const [text, setText] = useState("")
  const [original, setOriginal] = useState("")
  const [rewrite, setRewrite] = useState("")
  const [explanation, setExplanation] = useState(
    "added format, added tone",
  )
  const [suggestion, setSuggestion] = useState<SuggestionState>("idle")
  const [draftStatus, setDraftStatus] =
    useState<"accepted" | "editing" | "ignored" | null>(null)
  const [typing, setTyping] = useState(false)
  const [generating, setGenerating] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const [feedback, setFeedback] = useState(false)
  const editRef = useRef<HTMLTextAreaElement>(null)
  const suggestionTimerRef = useRef<number | null>(null)
  // Automatic mode: becomes true after the user stops typing for a short pause
  const [autoHint, setAutoHint] = useState(false)
  // Set when the app itself changes the text (Accept/Edit) so it is not re-analysed
  const skipAutoRef = useRef(false)

  useEffect(() => {
    setSuggestion("idle")
    setDraftStatus(null)
  }, [mode])

  // Cancel any in-flight chat request when the chat is closed or reset
  useEffect(() => () => abortRef.current?.abort(), [])

  useEffect(() => {
    return () => {
      if (suggestionTimerRef.current)
        window.clearTimeout(suggestionTimerRef.current)
    }
  }, [])

// Calls the local model and returns the cleaned rewrite + explanation.
// Returns null if the output is empty. Throws if the request itself fails.
const requestSuggestion = async (trimmedText: string, signal?: AbortSignal) => {
    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({
        model: "llama3.2:1b",
        stream: false,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...FEW_SHOT,
          { role: "user", content: trimmedText },
        ],
        options: { temperature: 0.1, num_predict: 160 },
      }),
    })

    if (!response.ok) throw new Error(`Ollama returned ${response.status}`)

    const data = await response.json()
    let rawOutput: string = data.message?.content ?? ""
    console.log("RAW MODEL OUTPUT:", rawOutput)

    // FIX 2: Post-Processing / Output Cleaning
    // Strips out AI preambles (e.g., "Here is the rewritten prompt:\n") and wrapping quotes
    rawOutput = rawOutput.replace(/^(here is|here's|sure|rewritten prompt)[^\n]*\n+/i, "").trim();
    rawOutput = rawOutput.replace(/^["']|["']$/g, "").trim();

    // FIX 1: Dynamic Explanation Parsing
    // Splits the model's output at the delimiter to separate the rewrite from the label
    let finalRewrite = rawOutput;
    let dynamicExplanation = "added detail and context"; // Fallback label

    if (rawOutput.includes("|||")) {
      // Ignore empty parts: the model sometimes writes "||| <rewrite>" or
      // "[ ] ||| <rewrite>", which left the rewrite blank and made Accept
      // paste an empty string.
      const parts = rawOutput
        .split("|||")
        .map((p: string) => p.replace(/^\[|\]$/g, "").trim())
        .filter((p: string) => p.length > 0);

      if (parts.length >= 2) {
        finalRewrite = parts[0];
        dynamicExplanation = parts[1].toLowerCase();
      } else if (parts.length === 1) {
        finalRewrite = parts[0];
      }
    }

    // Safety net: reject empty output, answers, and refusals
    const looksLikeRefusal =
      /^(i can't|i cannot|i can not|i'm sorry|i am sorry|sorry|i'm unable|i am unable|as an ai|unfortunately)/i.test(
        finalRewrite.trim(),
      );
    const tooLong = finalRewrite.length > 500;
    const noDelimiterAndLong = !rawOutput.includes("|||") && finalRewrite.length > 300;
    if (!finalRewrite.trim() || looksLikeRefusal || tooLong || noDelimiterAndLong)
      return null;

    return { rewrite: finalRewrite, explanation: dynamicExplanation };
};

const generate = async () => {
  const trimmedText = text.trim();
  if (!trimmedText) return;

  // FIX 3 & 4: True Edge States (Removed hardcoded dummy strings)
  // Real "Too Short" logic
  if (trimmedText.length < 10) {
    setSuggestion("short");
    return;
  }
  // Real "Already Clear" logic: if the user types a very detailed prompt (> 150 chars), skip AI
  if (trimmedText.length > 150) {
    setSuggestion("clear");
    return;
  }

  setOriginal(text);
  setSuggestion("loading");

  try {
    const result = await requestSuggestion(trimmedText);

    if (!result) {
      setSuggestion("service");
      return;
    }

    setRewrite(result.rewrite);
    setExplanation(result.explanation);
    setSuggestion("ready");

  } catch (error) {
    console.error("Ollama connection failed:", error);
    // FIX 3: True Fallback
    // Only triggers if Ollama crashes, the port is blocked, or the model is unloaded
    setSuggestion("service");
  }
};

  // AUTOMATIC MODE: when the user stops typing for 2 seconds, show a
  // "Suggestion available" hint. The model is NOT called until the user clicks
  // the hint, so there is no waiting while typing. Typing again hides the hint
  // and restarts the 2-second timer.
  useEffect(() => {
    setAutoHint(false)
    if (mode !== "automatic") return
    if (skipAutoRef.current) {
      skipAutoRef.current = false
      return
    }
    if (!text.trim()) return

    const timer = window.setTimeout(() => setAutoHint(true), 2000) // pause length
    return () => window.clearTimeout(timer)
  }, [text, mode])

  const openAutoHint = () => {
    setAutoHint(false)
    generate() // same path as the Improve button: loading, then the panel
  }

  const retry = () => {
    generate()
  }

  const updateText = (value: string) => {
    if (suggestionTimerRef.current)
      window.clearTimeout(suggestionTimerRef.current)
    setText(value)
    setDraftStatus((current) => (current === "accepted" ? null : current))
    setSuggestion("idle")
  }

  const send = async () => {
    const prompt = text.trim()
    if (!prompt || generating) return
    const history = messages // earlier exchanges, sent to the model as context
    setMessages((current) => [...current, { prompt }])
    setText("")
    setSuggestion("idle")
    setDraftStatus(null)
    setTyping(true)
    setGenerating(true)
    setFeedback(false)

    const controller = new AbortController()
    abortRef.current = controller
    let reply = ""
    const showReply = (value: string) =>
      setMessages((current) => {
        const next = [...current]
        next[next.length - 1] = { ...next[next.length - 1], reply: value }
        return next
      })

    try {
      await streamChatReply(
        history,
        prompt,
        (token) => {
          reply += token
          setTyping(false)
          showReply(reply)
        },
        controller.signal,
      )
      if (!reply.trim())
        showReply("The model returned an empty response. Please try again.")
    } catch (error) {
      if (controller.signal.aborted) return
      console.error("Chat model request failed:", error)
      const note = `Couldn’t get a reply from the chat model (${CHAT_MODEL}). Make sure Ollama is running and the model is installed: ollama pull ${CHAT_MODEL}`
      showReply(reply ? `${reply}\n\n[${note}]` : note)
    } finally {
      setTyping(false)
      setGenerating(false)
    }
  }

  const handleKey = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      send()
    }
  }

  const accept = () => {
    // Paste the suggestion into the message box; never overwrite it with nothing
    if (rewrite.trim()) {
      if (rewrite !== text) skipAutoRef.current = true
      setText(rewrite)
    }
    setSuggestion("idle")
    setDraftStatus(null)
  }

  const edit = () => {
    if (rewrite !== text) skipAutoRef.current = true
    setText(rewrite)
    setSuggestion("idle")
    setDraftStatus("editing")
    window.setTimeout(() => {
      const field = editRef.current
      if (!field) return
      field.focus()
      field.setSelectionRange(field.value.length, field.value.length) // caret at the end
    }, 0)
  }

  const dismissSuggestion = () => {
    setSuggestion("idle")
  }

  return (
    <main className="chat-page">
      <Conversation
        feedback={feedback}
        messages={messages}
        onRate={() => setFeedback(true)}
        typing={typing}
        generating={generating}
      />
      <div
        className={`composer-area ${messages.length ? "with-messages" : ""}`}
      >
        {mode === "automatic" && autoHint && suggestion === "idle" && (
          <button
            className="automatic-tooltip"
            onClick={openAutoHint}
            style={{
              cursor: "pointer",
              pointerEvents: "auto",
              userSelect: "none",
              zIndex: 5,
            }}
            type="button"
          >
            <Icon src={icons.sparkleSmall} size={16} />
            <span>Suggestion available</span>
          </button>
        )}
        <SuggestionCard
          onAccept={accept}
          onDismiss={() => setSuggestion("idle")}
          onEdit={edit}
          onIgnore={dismissSuggestion}
          onRetry={retry}
          explanation={explanation}
          original={original}
          rewrite={rewrite}
          state={suggestion}
        />
        {draftStatus && (
          <div className={`draft-status ${draftStatus}`}>
            {draftStatus === "accepted" && (
              <>
                <Icon src={icons.check} size={16} />
                <span>
                  Rewrite accepted · Review your prompt before sending
                </span>
                <button
                  onClick={() => {
                    setText(original)
                    setDraftStatus(null)
                  }}
                >
                  Undo
                </button>
              </>
            )}
            {draftStatus === "editing" && (
              <>
                <Icon src={icons.pencil} size={16} />
                <span>
                  Editing suggested rewrite · Make changes below before sending
                </span>
              </>
            )}
            {draftStatus === "ignored" && (
              <span>
                Suggestion dismissed. Your original prompt is unchanged.
              </span>
            )}
          </div>
        )}
        <div
          className={`composer ${draftStatus === "editing" ? "editing" : ""}`}
        >
          {/* One textarea for both normal and edit mode, so typing never remounts it
              and the caret stays where the user is typing */}
          <textarea
            aria-label="Message ChatAssist"
            className={draftStatus === "editing" ? "editable-prompt" : undefined}
            onChange={(event) => updateText(event.target.value)}
            onKeyDown={handleKey}
            placeholder="Write a message to start a conversation."
            ref={editRef}
            rows={2}
            value={text}
          />
          <div className="composer-actions">
            {mode === "request" && (
              <button
                className="improve"
                disabled={!text.trim() || suggestion === "loading"}
                onClick={generate}
              >
                <Icon src={icons.sparkleSmall} size={16} />
                Improve
              </button>
            )}
            <span />
            <button className="send" disabled={!text.trim()} onClick={send}>
              <Icon src={icons.send} size={16} />
              Send
            </button>
          </div>
        </div>
        <div className="composer-helper">
          <span>
            {draftStatus === "editing"
              ? "Edit directly in the message box. Nothing is sent until you press Send."
              : text
                ? "Nothing is sent until you press Send."
                : "Write a message to start a conversation."}
          </span>
          <span>Shift + Enter for a new line</span>
        </div>
      </div>
    </main>
  )
}

export default function App() {
  const [mode, setMode] = useState<Mode>("request")
  const [settingsOpen, setSettingsOpen] = useState(false)
  // Start on a fresh empty chat, with the saved chats listed in the sidebar
  const [initialChats] = useState(() => [newSession(), ...loadChats()])
  const [chats, setChats] = useState<ChatSession[]>(initialChats)
  const [activeId, setActiveId] = useState(initialChats[0].id)
  const active = chats.find((chat) => chat.id === activeId) ?? chats[0]
  const saved = chats.filter((chat) => chat.messages.length > 0)

  useEffect(() => {
    try {
      const toSave = chats.filter((chat) => chat.messages.length > 0)
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(toSave.slice(0, MAX_SAVED_CHATS)),
      )
    } catch {
      // Storage full or blocked: chats still work, they just won't be remembered
    }
  }, [chats])

  const updateMessages =
    (id: string) => (update: (current: ChatMessage[]) => ChatMessage[]) =>
      setChats((all) =>
        all.map((chat) =>
          chat.id === id ? { ...chat, messages: update(chat.messages) } : chat,
        ),
      )

  const newChat = () => {
    setSettingsOpen(false)
    if (active.messages.length === 0) return // already on an empty chat
    const fresh = newSession()
    setChats((all) => [fresh, ...all.filter((chat) => chat.messages.length > 0)])
    setActiveId(fresh.id)
  }

  const selectChat = (id: string) => {
    setSettingsOpen(false)
    setActiveId(id)
    setChats((all) => all.filter((chat) => chat.messages.length > 0 || chat.id === id))
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeId={active.id}
        chats={saved.slice(0, MAX_SIDEBAR_CHATS)}
        onNewChat={newChat}
        onSelect={selectChat}
        onSettings={() => setSettingsOpen(true)}
        settingsOpen={settingsOpen}
      />
      <section className="workspace">
        <Header
          mode={mode}
          onBack={() => setSettingsOpen(false)}
          onToggleMode={() =>
            setMode((current) =>
              current === "automatic" ? "request" : "automatic",
            )
          }
          settingsOpen={settingsOpen}
          title={chatTitle(active)}
        />
        {/* Stay mounted (just hidden) while Settings is open, so nothing is lost */}
        <div style={{ display: settingsOpen ? "none" : "contents" }}>
          <Chat
            key={active.id}
            messages={active.messages}
            mode={mode}
            setMessages={updateMessages(active.id)}
          />
        </div>
        {settingsOpen && <Settings mode={mode} onMode={setMode} />}
      </section>
    </div>
  )
}
import { useEffect, useRef, useState } from "react"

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

const history = [
  "Planning a study week",
  "Photosynthesis explained",
  "Ideas for a group project",
]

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

function makeReply(prompt: string) {
  const normalizedPrompt = prompt.trim().toLowerCase()
  if (normalizedPrompt === websiteOriginal) return websiteOriginalReply
  if (normalizedPrompt === websiteRewrite.toLowerCase())
    return websiteRewriteReply
  return "Here’s a clear starting point: climate change is driven primarily by greenhouse gas emissions from energy, transport, industry, and land use. Its effects include rising temperatures, more extreme weather, ecosystem disruption, and growing risks to health and livelihoods. A strong response combines rapid emissions reduction with practical adaptation."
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

function Sidebar({
  settingsOpen,
  onNewChat,
  onSettings,
}: {
  settingsOpen: boolean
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
        {history.map((item) => (
          <button key={item} onClick={onNewChat}>
            <Icon src={icons.message} size={16} />
            <span>{item}</span>
          </button>
        ))}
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
  settingsOpen,
  onBack,
  onToggleMode,
}: {
  mode: Mode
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
        <span>New chat</span>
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

function Conversation({
  feedback,
  messages,
  typing,
  onRate,
}: {
  feedback: boolean
  messages: { prompt: string; reply?: string }[]
  typing: boolean
  onRate: () => void
}) {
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
  const item = messages[messages.length - 1]
  return (
    <div aria-live="polite" className="conversation">
      <div className="user-message">{item.prompt}</div>
      {typing && (
        <div className="ai-message typing" aria-label="ChatAssist is typing">
          <span />
          <span />
          <span />
        </div>
      )}
      {item.reply && (
        <>
          <div
            className={`ai-message ${
              item.reply.startsWith("<!DOCTYPE") ? "code-reply" : ""
            }`}
          >
            {item.reply}
          </div>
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
        </>
      )}
    </div>
  )
}

function Chat({ mode }: { mode: Mode }) {
  const [text, setText] = useState("")
  const [original, setOriginal] = useState("")
  const [rewrite, setRewrite] = useState("")
  const [explanation, setExplanation] = useState(
    "added format, added tone",
  )
  const [suggestion, setSuggestion] = useState<SuggestionState>("idle")
  const [draftStatus, setDraftStatus] =
    useState<"accepted" | "editing" | "ignored" | null>(null)
  const [messages, setMessages] = useState<{ prompt: string; reply?: string }[]>(
    [],
  )
  const [typing, setTyping] = useState(false)
  const [feedback, setFeedback] = useState(false)
  const editRef = useRef<HTMLDivElement>(null)
  const suggestionTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setSuggestion("idle")
    setDraftStatus(null)
  }, [mode])

  useEffect(() => {
    return () => {
      if (suggestionTimerRef.current)
        window.clearTimeout(suggestionTimerRef.current)
    }
  }, [])

const generate = async () => {
  const trimmedText = text.trim();
  if (!trimmedText) return;

  // Trigger your existing UI loading animation
  setOriginal(text);
  setExplanation("added context, audience, and format");
  setSuggestion("loading");

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.2:1b",
        prompt: `Rewrite this prompt to be more detailed, adding context, audience, and format. Output ONLY the rewritten prompt, nothing else. Original prompt: "${trimmedText}"`,
        stream: false
      })
    });
    
    const data = await response.json();
    
    // Populate the suggestion card with the AI's response and show it
    setRewrite(data.response);
    setSuggestion("ready");
    
  } catch (error) {
    console.error("Ollama connection failed:", error);
    // This automatically triggers your existing red "Service Unavailable" card
    setSuggestion("service");
  }
};

  const retry = () => {
    if (suggestionTimerRef.current)
      window.clearTimeout(suggestionTimerRef.current)
    setSuggestion("loading")
    suggestionTimerRef.current = window.setTimeout(
      () => setSuggestion("service"),
      1200,
    )
  }

  const updateText = (value: string) => {
    if (suggestionTimerRef.current)
      window.clearTimeout(suggestionTimerRef.current)
    setText(value)
    setDraftStatus((current) => (current === "accepted" ? null : current))
    setSuggestion("idle")
  }

  const send = () => {
    const prompt = text.trim()
    if (!prompt) return
    setMessages((current) => [...current, { prompt }])
    setText("")
    setSuggestion("idle")
    setDraftStatus(null)
    setTyping(true)
    setFeedback(false)
    window.setTimeout(() => {
      setTyping(false)
      setMessages((current) => {
        const next = [...current]
        next[next.length - 1] = {
          ...next[next.length - 1],
          reply: makeReply(prompt),
        }
        return next
      })
    }, 1200)
  }

  const handleKey = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      send()
    }
  }

  const accept = () => {
    setText(rewrite)
    setSuggestion("idle")
    setDraftStatus(null)
  }

  const edit = () => {
    setText(rewrite)
    setSuggestion("idle")
    setDraftStatus("editing")
    window.setTimeout(() => editRef.current?.focus(), 0)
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
      />
      <div
        className={`composer-area ${messages.length ? "with-messages" : ""}`}
      >
        {mode === "automatic" && text.trim() && (
          <div className="automatic-tooltip">
            <Icon src={icons.sparkleSmall} size={16} />
            <span>Suggestion available</span>
          </div>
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
          {draftStatus === "editing" ? (
            <div
              aria-label="Message ChatAssist"
              className="editable-prompt"
              contentEditable
              onInput={(event) =>
                setText(event.currentTarget.textContent || "")
              }
              onKeyDown={handleKey}
              ref={editRef}
              role="textbox"
              suppressContentEditableWarning
            >
              {text}
            </div>
          ) : (
            <textarea
              aria-label="Message ChatAssist"
              onChange={(event) => updateText(event.target.value)}
              onKeyDown={handleKey}
              placeholder="Write a message to start a conversation."
              rows={2}
              value={text}
            />
          )}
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
  const [chatKey, setChatKey] = useState(0)

  const newChat = () => {
    setSettingsOpen(false)
    setChatKey((key) => key + 1)
  }

  return (
    <div className="app-shell">
      <Sidebar
        onNewChat={newChat}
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
        />
        {settingsOpen ? (
          <Settings mode={mode} onMode={setMode} />
        ) : (
          <Chat key={chatKey} mode={mode} />
        )}
      </section>
    </div>
  )
}

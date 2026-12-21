"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { sendContactEmail } from "@/actions/contact"
import { CheckCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline"

export function ContactForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    setStatus(null)

    const res = await sendContactEmail({ name, email, message })

    setIsSubmitting(false)

    if (res.success) {
      setStatus({
        type: "success",
        text: "Thank you! Your message has been sent successfully. I'll get back to you soon.",
      })
      setName("")
      setEmail("")
      setMessage("")
    } else {
      setStatus({
        type: "error",
        text: res.error || "Failed to send message. Please try again later.",
      })
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {status && (
        <div
          className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${
            status.type === "success"
              ? "border-success/30 bg-success/10 text-success"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircleIcon className="h-5 w-5 shrink-0" />
          ) : (
            <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
          )}
          <p className="leading-relaxed">{status.text}</p>
        </div>
      )}

      <div>
        <label className="ds-eyebrow mb-2 block !text-[0.6rem]">
          Name <span className="text-[var(--primary)]">*</span>
        </label>
        <Input
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="h-12 rounded-xl border-white/12 bg-white/[0.04] px-4 text-base text-white placeholder:text-white/35 focus-visible:border-[var(--primary)] focus-visible:ring-[var(--primary)]/30"
        />
      </div>

      <div>
        <label className="ds-eyebrow mb-2 block !text-[0.6rem]">
          Email <span className="text-[var(--primary)]">*</span>
        </label>
        <Input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-12 rounded-xl border-white/12 bg-white/[0.04] px-4 text-base text-white placeholder:text-white/35 focus-visible:border-[var(--primary)] focus-visible:ring-[var(--primary)]/30"
        />
      </div>

      <div>
        <label className="ds-eyebrow mb-2 block !text-[0.6rem]">
          Message
        </label>
        <Textarea
          placeholder="Type your message..."
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="min-h-36 rounded-xl py-3 border-white/12 bg-white/[0.04] px-4 text-base text-white placeholder:text-white/35 focus-visible:border-[var(--primary)] focus-visible:ring-[var(--primary)]/30"
        />
      </div>

      <button type="submit" disabled={isSubmitting} className="ds-btn mt-2 w-full disabled:opacity-50">
        {isSubmitting ? "Sending…" : "Send message"}
      </button>
    </form>
  )
}

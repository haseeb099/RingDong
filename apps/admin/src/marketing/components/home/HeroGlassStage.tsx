import { intlLocale } from "@lobbystack/shared"
import { CalendarCheck, CheckCircle2, MessageSquareText, PhoneCall, ShieldCheck } from "lucide-react"

import { Illustration } from "@/marketing/components/system/art"
import type { Locale } from "@/marketing/i18n"

const stageCopy = {
  en: {
    previewBadge: "Sample call preview",
    liveStatus: "Answering inbound call",
    callerName: "New customer enquiry",
    callerNumber: "(555) 014-2290 · 00:42",
    callerBubble: "Hi, do you have an opening for a service visit this Tuesday afternoon?",
    agentName: "RINGTOZ AI Receptionist",
    agentBubble: "Yes, we have Tuesday at 2:30 PM available. Would you like me to reserve that slot and text you the confirmation?",
    bookingTitle: "Appointment confirmed",
    bookingDetail: "Calendar updated · SMS confirmation sent",
    knowledgeChip: "Synced with business hours & services",
  },
  fr: {
    previewBadge: "Aperçu d'appel",
    liveStatus: "Appel entrant en cours",
    callerName: "Nouvelle demande client",
    callerNumber: "(555) 014-2290 · 00:42",
    callerBubble: "Bonjour, avez-vous un créneau disponible ce mardi après-midi ?",
    agentName: "Réceptionniste IA RINGTOZ",
    agentBubble: "Oui, mardi à 14 h 30 est libre. Souhaitez-vous que je réserve ce créneau et vous envoie la confirmation par SMS ?",
    bookingTitle: "Rendez-vous confirmé",
    bookingDetail: "Agenda mis à jour · SMS envoyé",
    knowledgeChip: "Synchronisé avec vos services et horaires",
  },
  es: {
    previewBadge: "Vista previa de ejemplo",
    liveStatus: "Atendiendo llamada entrante",
    callerName: "Nueva consulta de cliente",
    callerNumber: "(555) 014-2290 · 00:42",
    callerBubble: "Hola, ¿tienen espacio para una visita este martes por la tarde?",
    agentName: "Recepcionista IA RINGTOZ",
    agentBubble: "Sí, tenemos disponible el martes a las 2:30 p. m. ¿Desea que reserve esa hora y le envíe la confirmación por SMS?",
    bookingTitle: "Cita confirmada",
    bookingDetail: "Calendario actualizado · SMS enviado",
    knowledgeChip: "Sincronizado con horarios y servicios",
  },
  sr: {
    previewBadge: "Primer prikaza poziva",
    liveStatus: "Odgovaranje na dolazni poziv",
    callerName: "Novi upit klijenta",
    callerNumber: "(555) 014-2290 · 00:42",
    callerBubble: "Zdravo, imate li slobodan termin ovog utorka popodne?",
    agentName: "RINGTOZ AI recepcioner",
    agentBubble: "Da, utorak u 14:30 je slobodan. Želite li da rezervišem taj termin i pošaljem Vam SMS potvrdu?",
    bookingTitle: "Termin potvrđen",
    bookingDetail: "Kalendar ažuriran · SMS potvrda poslata",
    knowledgeChip: "Usklađeno sa radnim vremenom i uslugama",
  },
} satisfies Record<Locale, Record<string, string>>

const WAVE_HEIGHTS = [10, 18, 28, 16, 34, 24, 14, 30, 38, 22, 12, 26, 36, 20, 15, 29, 22, 14, 25, 18, 12, 20, 14, 9]

function sampleSlot(locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2026, 10, 3, 14, 30)))
}

/**
 * Glass call interface for the hero: audio waveform, live conversation preview,
 * and floating appointment confirmation. Marked decorative (.fc-decoration) and
 * labeled as a sample preview so illustrative text is clearly distinguished.
 */
export function HeroGlassStage({ locale = "en" }: { locale?: Locale }) {
  const copy = stageCopy[locale]

  return (
    <Illustration className="relative mx-auto w-full max-w-[33rem] py-3">
      {/* Ambient radial glow behind the glass call card */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-[2rem] opacity-80 blur-2xl"
        style={{
          background:
            "radial-gradient(circle at 28% 22%, rgba(79, 70, 229, 0.20), transparent 58%), radial-gradient(circle at 82% 76%, rgba(6, 182, 212, 0.18), transparent 55%)",
        }}
      />

      {/* Top-right floating status chip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="glass-subtle inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium text-slate-700">
          <span className="relative flex size-2">
            <span className="status-dot-pulse absolute inline-flex size-full rounded-full bg-[#16A34A]" />
            <span className="relative inline-flex size-2 rounded-full bg-[#16A34A]" />
          </span>
          {copy.liveStatus}
        </span>
        <span className="rounded-full border border-slate-900/8 bg-white/80 px-2.5 py-0.5 font-mono text-[0.6875rem] font-medium text-muted-foreground">
          {copy.previewBadge}
        </span>
      </div>

      {/* Main Glass Call Interface */}
      <div className="glass-panel relative overflow-hidden p-5 sm:p-6">
        {/* Call header + AI Voice Orb & Waveform */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] via-[#6366F1] to-[#06B6D4] text-white shadow-md shadow-indigo-500/20">
              <PhoneCall className="size-5" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{copy.callerName}</p>
              <p className="font-mono text-xs text-muted-foreground tabular-nums">{copy.callerNumber}</p>
            </div>
          </div>

          {/* Animated AI voice waveform */}
          <div className="flex h-10 items-center gap-[3px] rounded-xl border border-indigo-500/12 bg-indigo-500/[0.05] px-3">
            {WAVE_HEIGHTS.slice(0, 14).map((height, idx) => (
              <span
                key={idx}
                className="wave-bar w-[3px] rounded-full bg-gradient-to-t from-[#4F46E5] to-[#06B6D4]"
                style={{
                  height: `${Math.max(8, Math.round(height * 0.72))}px`,
                  animationDelay: `${(idx * 90) % 900}ms`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Live conversation preview */}
        <div className="mt-4 space-y-3">
          <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-slate-900/[0.06] bg-white/90 px-4 py-3 shadow-2xs">
            <p className="text-[0.8125rem] leading-relaxed text-slate-700">{copy.callerBubble}</p>
          </div>

          <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm border border-indigo-500/18 bg-gradient-to-br from-indigo-500/[0.09] via-violet-500/[0.06] to-cyan-500/[0.07] px-4 py-3">
            <p className="mb-1 flex items-center gap-1.5 font-mono text-[0.6875rem] font-semibold text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              {copy.agentName}
            </p>
            <p className="text-[0.8125rem] leading-relaxed text-foreground">{copy.agentBubble}</p>
          </div>
        </div>

        {/* Synced knowledge indicator */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-primary" />
            {copy.knowledgeChip}
          </span>
          <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
            <MessageSquareText className="size-3.5" />
            SMS
          </span>
        </div>
      </div>

      {/* Floating Appointment Confirmation Card */}
      <div className="glass-card relative z-10 mx-auto -mt-3 w-[94%] border-white/90 bg-white/92 p-4 shadow-lg sm:ml-auto sm:mr-3 sm:w-[22rem]">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/12 text-[#16A34A]">
            <CalendarCheck className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-foreground">{copy.bookingTitle}</p>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#16A34A]/10 px-2 py-0.5 text-[0.6875rem] font-semibold text-[#15803D]">
                <CheckCircle2 className="size-3" />
                {sampleSlot(locale)}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{copy.bookingDetail}</p>
          </div>
        </div>
      </div>
    </Illustration>
  )
}

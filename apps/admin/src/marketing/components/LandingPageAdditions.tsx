import {
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  History,
  Pencil,
  PhoneCall,
  ShieldCheck,
  TrendingUp,
} from "lucide-react"

import type { Locale } from "@/marketing/i18n"

// Localized copy for the homepage sections.
export const homeSectionsCopy = {
  en: {
    benefits: {
      heading: "A reliable front desk for every busy workday",
      body: "When your team is helping customers in person or out on a job, RINGTOZ keeps your phone line responsive and organized.",
      items: [
        {
          title: "Answer more customer calls",
          description: "Pick up incoming calls right away, including busy hours, evenings, weekends and multiple callers at the same time.",
          icon: PhoneCall,
        },
        {
          title: "Reduce missed opportunities",
          description: "Engage ready-to-book callers on the first ring so enquiries stay with your business instead of going to voicemail.",
          icon: TrendingUp,
        },
        {
          title: "Automate appointment bookings",
          description: "Check open calendar slots during the conversation, confirm the appointment and text the details to the customer.",
          icon: CalendarCheck,
        },
        {
          title: "Consistent customer support",
          description: "Give clear, polite answers grounded in your actual services, business hours, pricing pages and policies.",
          icon: ShieldCheck,
        },
        {
          title: "Less administrative busywork",
          description: "Receive structured call summaries, searchable transcripts and organized contact records without transcribing voicemails.",
          icon: ClipboardCheck,
        },
      ],
    },
    extension: {
      heading: "Every missed call is a job a competitor can book",
      body: "RINGTOZ picks up the calls you cannot reach, so callers book with your business while they are still on the line.",
    },
    extensionCards: [
      {
        title: "Book the appointment during the call",
        description:
          "RINGTOZ asks what the caller needs, checks your availability and confirms the appointment or callback request.",
        cta: "See how it works",
        href: "#how-it-works",
      },
      {
        title: "Route urgent calls to your team",
        description:
          "RINGTOZ handles routine enquiries, transfers urgent calls to a person and logs a summary for the rest.",
        cta: "Explore capabilities",
        href: "#features",
      },
    ],
    connected: {
      heading: "Grounded in your business knowledge from day one",
      body: "Import your website, upload your documents and add your services, hours and policies. RINGTOZ answers callers with the exact details your team uses and refreshes your website weekly.",
    },
    quality: {
      heading: "Handle calls the way a great receptionist does",
      body: "Pick up when your team is busy, book during the call and hand urgent situations to a person.",
      learnMoreLabel: "Explore AI phone answering",
      learnMoreHref: "/solutions/ai-phone-answering/",
      toolCards: [
        {
          title: "Answers when you need coverage",
          description:
            "Use RINGTOZ for every call, or only when lines are busy or your business is closed.",
        },
        {
          title: "Bookings confirmed without phone tag",
          description:
            "RINGTOZ offers open times, books the visit and sends an SMS confirmation to the caller.",
        },
        {
          title: "Human handoff when it matters",
          description:
            "Urgent or sensitive calls transfer to the number you choose, with context saved in the transcript.",
        },
      ],
    },
    workflow: {
      heading: "Get started in three simple steps",
      body: "Set up your AI receptionist in minutes and refine how it answers, books and routes calls anytime.",
      steps: [
        {
          title: "Configure your AI receptionist",
          description:
            "Import your website, add your services and hours, and choose your greeting, voice and call handling rules.",
        },
        {
          title: "Connect your business phone number",
          description:
            "Claim a dedicated local phone number in the dashboard or forward calls from the number customers already dial.",
        },
        {
          title: "Start handling customer enquiries",
          description:
            "RINGTOZ answers calls, schedules appointments, sends SMS confirmations and saves transcripts in your inbox.",
        },
      ],
    },
    experienceAi: {
      heading: "Speak with RINGTOZ live in your browser",
      body: "Start a real voice conversation to hear how RINGTOZ greets callers, answers service questions and checks appointment availability.",
      promptsLabel: "Try asking during the demo",
      prompts: [
        "\"What are your business hours this week?\"",
        "\"Do you have an appointment opening on Tuesday afternoon?\"",
        "\"I have an urgent issue and need someone to call me back.\"",
      ],
      privacyNote: "Audio starts only when you press Start call and grant microphone access.",
    },
    control: {
      heading: "You stay in control of every call",
      body: "RINGTOZ handles routine conversations while you decide what it knows, what it can book and when a person steps in.",
      imageAlt:
        "RINGTOZ dashboard with call metrics, follow-up queue, upcoming appointments and recent calls",
      cards: [
        {
          title: "Update instructions anytime",
          description:
            "Edit services, pricing, policies and call rules yourself whenever your schedule or offerings change.",
          icon: Pencil,
        },
        {
          title: "Review every call in one place",
          description:
            "Audio recordings, transcripts, summaries and bookings stay together for easy team follow-up.",
          icon: History,
        },
      ],
    },
    pricing: {
      heading: "Simple plans that grow with your call volume",
      body: "Start free with 30 voice minutes a month and a phone number for 14 days, then upgrade when your business needs more capacity.",
      badge: "Most popular",
      viewDetails: "Compare all plan details",
      note: "No credit card required to start.",
    },
    developers: {
      heading: "Built for agencies, resellers and technical teams too",
      body: "Run your own branded AI receptionist SaaS or deploy the open-source stack on your own servers with full API, CLI and MCP access.",
      whiteLabelTitle: "White-label platform for agencies",
      whiteLabelBody: "Launch under your own domain and brand, package custom voice minute plans and bill clients directly through Stripe Connect.",
      whiteLabelCta: "Explore white-label",
      selfHostedTitle: "Open-source, self-hosted, API & MCP",
      selfHostedBody: "Deploy the MIT-licensed platform on your infrastructure, automate onboarding via the v1 REST API and CLI, or connect Claude and Cursor through MCP.",
      selfHostedCta: "Self-hosting guide",
      apiCta: "API & MCP",
    },
    openSource: {
      heading: "Open source. Run it yourself or use RINGTOZ Cloud.",
      body: "Deploy RINGTOZ on your own servers and keep call recordings and customer data in your infrastructure.",
      selfHostedCta: "Self-hosting overview",
    },
  },
  fr: {
    benefits: {
      heading: "Un accueil fiable pour chaque journée chargée",
      body: "Lorsque votre équipe accompagne des clients sur place ou sur le terrain, RINGTOZ garde votre ligne réactive et structurée.",
      items: [
        {
          title: "Répondez à davantage d'appels",
          description: "Décrochez immédiatement, y compris pendant les heures de pointe, en soirée, le week-end et lors d'appels simultanés.",
          icon: PhoneCall,
        },
        {
          title: "Réduisez les opportunités manquées",
          description: "Accueillez les clients prêts à réserver dès la première sonnerie au lieu de les renvoyer vers la messagerie vocale.",
          icon: TrendingUp,
        },
        {
          title: "Automatisez la prise de rendez-vous",
          description: "Consultez vos créneaux libres pendant l'appel, confirmez la réservation et envoyez les détails par SMS.",
          icon: CalendarCheck,
        },
        {
          title: "Offrez un accueil constant",
          description: "Donnez des réponses claires et courtoises fondées sur vos services, horaires, tarifs et politiques réels.",
          icon: ShieldCheck,
        },
        {
          title: "Allégez le travail administratif",
          description: "Recevez des résumés structurés, des transcriptions consultables et des fiches contacts prêtes à l'emploi.",
          icon: ClipboardCheck,
        },
      ],
    },
    extension: {
      heading: "Chaque appel manqué est un client que votre concurrent peut capter",
      body: "RINGTOZ décroche quand vous ne pouvez pas et planifie le rendez-vous pendant l'appel.",
    },
    extensionCards: [
      {
        title: "Fixez le rendez-vous en direct",
        description:
          "RINGTOZ identifie le besoin de l'appelant, vérifie votre agenda et confirme le créneau.",
        cta: "Voir le fonctionnement",
        href: "#how-it-works",
      },
      {
        title: "Transférez les urgences à votre équipe",
        description:
          "RINGTOZ traite les demandes courantes, transfère les appels urgents et enregistre un résumé clair.",
        cta: "Voir les fonctionnalités",
        href: "#features",
      },
    ],
    connected: {
      heading: "Il connaît votre entreprise dès le premier jour",
      body: "Importez votre site web, ajoutez vos documents, vos services, vos horaires et vos politiques. RINGTOZ répond avec les informations exactes de votre équipe et relit votre site chaque semaine.",
    },
    quality: {
      heading: "Traitez chaque appel avec le soin d'un accueil professionnel",
      body: "Il décroche quand vous êtes occupé, réserve pendant l'appel et transmet les urgences à une personne.",
      learnMoreLabel: "Découvrir la réponse téléphonique IA",
      learnMoreHref: "/solutions/ai-phone-answering/",
      toolCards: [
        {
          title: "Décroche selon vos horaires",
          description:
            "Activez RINGTOZ sur tous les appels ou uniquement lorsque votre équipe est occupée ou fermée.",
        },
        {
          title: "Rendez-vous confirmés sans rappels",
          description:
            "RINGTOZ propose les créneaux libres, valide le rendez-vous et envoie un SMS de confirmation.",
        },
        {
          title: "Passage de relais humain",
          description:
            "Les appels urgents sont transférés au numéro choisi avec le motif dans la transcription.",
        },
      ],
    },
    workflow: {
      heading: "Démarrez en trois étapes simples",
      body: "Configurez votre réceptionniste IA en quelques minutes et ajustez vos règles à tout moment.",
      steps: [
        {
          title: "Configurez votre réceptionniste IA",
          description:
            "Importez votre site web, renseignez vos services et horaires, puis choisissez la voix et les consignes d'accueil.",
        },
        {
          title: "Connectez votre numéro professionnel",
          description:
            "Activez un nouveau numéro local ou transférez les appels du numéro que vos clients composent déjà.",
        },
        {
          title: "Commencez à traiter les demandes",
          description:
            "RINGTOZ répond aux appels, réserve les rendez-vous, envoie les SMS et archive chaque transcription.",
        },
      ],
    },
    experienceAi: {
      heading: "Parlez avec RINGTOZ en direct depuis votre navigateur",
      body: "Lancez une conversation vocale réelle pour écouter comment RINGTOZ accueille les clients, répond aux questions et vérifie les disponibilités.",
      promptsLabel: "Exemples de questions à poser",
      prompts: [
        "« Quels sont vos horaires d'ouverture cette semaine ? »",
        "« Avez-vous une disponibilité mardi après-midi ? »",
        "« J'ai une urgence et j'aimerais être rappelé rapidement. »",
      ],
      privacyNote: "Le microphone ne s'active que lorsque vous cliquez sur Lancer l'appel.",
    },
    control: {
      heading: "Vous gardez le contrôle de chaque appel",
      body: "RINGTOZ gère les demandes courantes selon vos consignes et vos règles de transfert.",
      imageAlt:
        "Tableau de bord RINGTOZ avec indicateurs d'appels, rendez-vous à venir et appels récents",
      cards: [
        {
          title: "Modifiez vos consignes à tout moment",
          description:
            "Mettez à jour vos services, tarifs et règles dès que votre activité évolue.",
          icon: Pencil,
        },
        {
          title: "Retrouvez chaque appel au même endroit",
          description:
            "Enregistrements, transcriptions, résumés et réservations sont centralisés pour votre équipe.",
          icon: History,
        },
      ],
    },
    pricing: {
      heading: "Des tarifs clairs qui évoluent avec vos appels",
      body: "Commencez gratuitement avec 30 minutes vocales par mois et un numéro pendant 14 jours, puis passez à Starter ou Pro selon vos besoins.",
      badge: "Le plus populaire",
      viewDetails: "Comparer tous les forfaits",
      note: "Aucune carte bancaire requise pour commencer.",
    },
    developers: {
      heading: "Conçu aussi pour les agences, revendeurs et équipes techniques",
      body: "Lancez votre propre offre en marque blanche ou déployez la plateforme open source sur vos serveurs avec API, CLI et MCP.",
      whiteLabelTitle: "Plateforme en marque blanche",
      whiteLabelBody: "Opérez sous votre domaine et votre marque, créez vos forfaits de minutes et facturez vos clients via Stripe Connect.",
      whiteLabelCta: "Découvrir la marque blanche",
      selfHostedTitle: "Open source, auto-hébergement, API et MCP",
      selfHostedBody: "Hébergez la pile sous licence MIT, automatisez vos comptes via l'API v1 et le CLI, ou connectez vos assistants via MCP.",
      selfHostedCta: "Guide d'auto-hébergement",
      apiCta: "API et MCP",
    },
    openSource: {
      heading: "Open source. Auto-hébergez-le ou choisissez RINGTOZ Cloud.",
      body: "Déployez RINGTOZ sur vos serveurs et conservez les enregistrements et données clients dans votre infrastructure.",
      selfHostedCta: "Aperçu de l'auto-hébergement",
    },
  },
  es: {
    benefits: {
      heading: "Una recepción confiable para cada jornada de trabajo",
      body: "Cuando su equipo atiende clientes en persona o en terreno, RINGTOZ mantiene su línea telefónica activa y ordenada.",
      items: [
        {
          title: "Atienda más llamadas de clientes",
          description: "Responda al instante en horas punta, noches, fines de semana y cuando varias personas llaman al mismo tiempo.",
          icon: PhoneCall,
        },
        {
          title: "Reduzca oportunidades perdidas",
          description: "Reciba a quienes están listos para reservar en el primer tono en lugar de enviarlos al buzón de voz.",
          icon: TrendingUp,
        },
        {
          title: "Automatice la reserva de citas",
          description: "Consulte espacios libres durante la llamada, confirme la cita y envíe los detalles por SMS al cliente.",
          icon: CalendarCheck,
        },
        {
          title: "Atención consistente y precisa",
          description: "Ofrezca respuestas amables basadas en sus servicios, horarios, precios y políticas reales.",
          icon: ShieldCheck,
        },
        {
          title: "Menos carga administrativa",
          description: "Reciba resúmenes claros, transcripciones completas y fichas de contacto sin escuchar mensajes de voz.",
          icon: ClipboardCheck,
        },
      ],
    },
    extension: {
      heading: "Cada llamada perdida es una cita que puede llevarse su competencia",
      body: "RINGTOZ contesta cuando usted no puede y agenda la cita antes de que el cliente cuelgue.",
    },
    extensionCards: [
      {
        title: "Reserve durante la llamada",
        description:
          "RINGTOZ consulta qué necesita el cliente, revisa su agenda y confirma la cita o solicitud de devolución.",
        cta: "Ver cómo funciona",
        href: "#how-it-works",
      },
      {
        title: "Envíe las urgencias a su equipo",
        description:
          "RINGTOZ resuelve las llamadas habituales, transfiere las urgentes y guarda un resumen del resto.",
        cta: "Explorar funciones",
        href: "#features",
      },
    ],
    connected: {
      heading: "Conoce su negocio desde el primer día",
      body: "Importe su sitio web, suba sus documentos y agregue sus servicios, horarios y políticas. RINGTOZ responde con la información exacta de su empresa y actualiza su web cada semana.",
    },
    quality: {
      heading: "Atienda cada llamada con criterio profesional",
      body: "Contesta cuando su equipo está ocupado, reserva en el momento y transfiere casos urgentes a una persona.",
      learnMoreLabel: "Conocer la atención telefónica con IA",
      learnMoreHref: "/solutions/ai-phone-answering/",
      toolCards: [
        {
          title: "Cobertura cuando la necesita",
          description:
            "Atienda todas las llamadas o solo cuando las líneas estén ocupadas o el negocio esté cerrado.",
        },
        {
          title: "Citas sin llamadas de ida y vuelta",
          description:
            "RINGTOZ propone horarios disponibles, confirma la reserva y envía confirmación por SMS.",
        },
        {
          title: "Transferencia a una persona",
          description:
            "Las urgencias pasan al número que usted defina con el motivo registrado en la transcripción.",
        },
      ],
    },
    workflow: {
      heading: "Empiece en tres pasos sencillos",
      body: "Configure su recepcionista con IA en minutos y ajuste cómo responde, agenda y transfiere cuando lo necesite.",
      steps: [
        {
          title: "Configure su recepcionista con IA",
          description:
            "Importe su sitio web, agregue sus servicios y horarios, y defina el saludo, la voz y las reglas de atención.",
        },
        {
          title: "Conecte el teléfono de su negocio",
          description:
            "Obtenga un número local nuevo desde el panel o desvíe las llamadas del número al que ya llaman sus clientes.",
        },
        {
          title: "Empiece a atender consultas",
          description:
            "RINGTOZ responde llamadas, agenda citas, envía confirmaciones por SMS y guarda cada transcripción.",
        },
      ],
    },
    experienceAi: {
      heading: "Hable con RINGTOZ en vivo desde su navegador",
      body: "Inicie una conversación de voz real para escuchar cómo RINGTOZ saluda, responde dudas de servicios y revisa citas disponibles.",
      promptsLabel: "Pruebe preguntar durante la demo",
      prompts: [
        "«¿Cuál es su horario de atención esta semana?»",
        "«¿Tienen espacio para una cita el martes por la tarde?»",
        "«Tengo una urgencia y necesito que alguien me devuelva la llamada.»",
      ],
      privacyNote: "El audio solo comienza cuando pulsa Iniciar llamada y autoriza el micrófono.",
    },
    control: {
      heading: "Usted mantiene el control de cada llamada",
      body: "RINGTOZ atiende las llamadas rutinarias y usted define qué sabe, qué agenda y cuándo interviene su equipo.",
      imageAlt:
        "Panel de RINGTOZ con métricas de llamadas, próximas citas y llamadas recientes",
      cards: [
        {
          title: "Actualice instrucciones cuando quiera",
          description:
            "Modifique servicios, precios, políticas y reglas el mismo día en que cambie su operación.",
          icon: Pencil,
        },
        {
          title: "Revise cada conversación en un lugar",
          description:
            "Grabaciones, transcripciones, resúmenes y citas quedan organizados para su equipo.",
          icon: History,
        },
      ],
    },
    pricing: {
      heading: "Planes claros que acompañan el crecimiento de su negocio",
      body: "Empiece gratis con 30 minutos de voz al mes y un número durante 14 días, y pase a Starter o Pro cuando aumenten las llamadas.",
      badge: "Más popular",
      viewDetails: "Comparar todos los planes",
      note: "No necesita tarjeta de crédito para empezar.",
    },
    developers: {
      heading: "Preparado también para agencias, revendedores y desarrolladores",
      body: "Ofrezca su propio servicio de recepcionista con IA en marca blanca o aloje la plataforma de código abierto con API, CLI y MCP.",
      whiteLabelTitle: "Plataforma de marca blanca para agencias",
      whiteLabelBody: "Opere bajo su propio dominio y marca, arme planes personalizados y cobre directamente con Stripe Connect.",
      whiteLabelCta: "Explorar marca blanca",
      selfHostedTitle: "Código abierto, autoalojamiento, API y MCP",
      selfHostedBody: "Despliegue el sistema bajo licencia MIT en sus servidores, automatice con la API v1 y el CLI, o conecte agentes vía MCP.",
      selfHostedCta: "Guía de autoalojamiento",
      apiCta: "API y MCP",
    },
    openSource: {
      heading: "Código abierto. Alójelo usted mismo o use RINGTOZ Cloud.",
      body: "Ejecute RINGTOZ en sus servidores y conserve las grabaciones y datos de clientes en su infraestructura.",
      selfHostedCta: "Sobre el autoalojamiento",
    },
  },
  sr: {
    benefits: {
      heading: "Pouzdana recepcija tokom svakog radnog dana",
      body: "Dok Vaš tim radi sa klijentima uživo ili na terenu, RINGTOZ održava telefonsku liniju dostupnom i urednom.",
      items: [
        {
          title: "Odgovorite na više poziva klijenata",
          description: "Javite se odmah tokom gužve, uveče, vikendom i kada više klijenata zove u isto vreme.",
          icon: PhoneCall,
        },
        {
          title: "Smanjite broj propuštenih prilika",
          description: "Prihvatite klijente spremne za zakazivanje na prvo zvono umesto da ih šaljete na govornu poštu.",
          icon: TrendingUp,
        },
        {
          title: "Automatizujte zakazivanje termina",
          description: "Proverite slobodne termine tokom razgovora, potvrdite rezervaciju i pošaljite detalje SMS porukom.",
          icon: CalendarCheck,
        },
        {
          title: "Dosledna podrška klijentima",
          description: "Pružite jasne i ljubazne odgovore zasnovane na Vašim stvarnim uslugama, radnom vremenu i pravilima.",
          icon: ShieldCheck,
        },
        {
          title: "Manje administrativnog posla",
          description: "Dobijajte pregledne rezimee poziva, transkripte i uredne kontakte bez preslušavanja govorne pošte.",
          icon: ClipboardCheck,
        },
      ],
    },
    extension: {
      heading: "Svaki propušten poziv je prilika koju može preuzeti konkurencija",
      body: "RINGTOZ se javlja kada Vi ne stižete, pa klijenti zakazuju termin dok su još na vezi.",
    },
    extensionCards: [
      {
        title: "Zakažite termin tokom poziva",
        description:
          "RINGTOZ beleži šta klijentu treba, proverava kalendar i potvrđuje termin ili povratni poziv.",
        cta: "Pogledajte kako radi",
        href: "#how-it-works",
      },
      {
        title: "Preusmerite hitne pozive svom timu",
        description:
          "RINGTOZ obavlja rutinske upite, hitne pozive prebacuje osobi, a za ostale čuva rezime.",
        cta: "Pogledajte mogućnosti",
        href: "#features",
      },
    ],
    connected: {
      heading: "Poznaje Vašu firmu od prvog dana",
      body: "Uvezite sajt, dodajte dokumenta, usluge, radno vreme i pravila poslovanja. RINGTOZ odgovara tačnim podacima Vašeg tima i svake nedelje osvežava sadržaj sajta.",
    },
    quality: {
      heading: "Odgovarajte na pozive kao iskusan recepcioner",
      body: "Preuzima pozive kada ste zauzeti, zakazuje tokom razgovora i hitne slučajeve spaja sa osobom.",
      learnMoreLabel: "Saznajte više o AI javljanju",
      learnMoreHref: "/solutions/ai-phone-answering/",
      toolCards: [
        {
          title: "Javlja se kada Vam treba pokrivenost",
          description:
            "Koristite RINGTOZ za svaki poziv ili samo kada su linije zauzete ili firma ne radi.",
        },
        {
          title: "Zakazivanje bez jurenja telefonom",
          description:
            "RINGTOZ nudi slobodne termine, potvrđuje posetu i šalje SMS potvrdu klijentu.",
        },
        {
          title: "Čovek preuzima kada je važno",
          description:
            "Hitni pozivi se prebacuju na broj koji odredite uz razlog sačuvan u transkriptu.",
        },
      ],
    },
    workflow: {
      heading: "Počnite u tri jednostavna koraka",
      body: "Podesite svog AI recepcionera za nekoliko minuta i prilagođavajte pravila kad god zatreba.",
      steps: [
        {
          title: "Podesite svog AI recepcionera",
          description:
            "Uvezite sajt, dodajte usluge i radno vreme, pa izaberite pozdrav, glas i pravila obrade poziva.",
        },
        {
          title: "Povežite poslovni broj telefona",
          description:
            "Preuzmite novi lokalni broj na kontrolnoj tabli ili preusmerite pozive sa broja koji klijenti već zovu.",
        },
        {
          title: "Počnite sa prijemom upita klijenata",
          description:
            "RINGTOZ odgovara na pozive, zakazuje termine, šalje SMS potvrde i čuva transkripte u sandučetu.",
        },
      ],
    },
    experienceAi: {
      heading: "Razgovarajte sa servisom RINGTOZ uživo u pregledaču",
      body: "Pokrenite pravi glasovni razgovor da čujete kako RINGTOZ pozdravlja klijente, odgovara na pitanja i proverava slobodne termine.",
      promptsLabel: "Isprobajte pitanja tokom demo poziva",
      prompts: [
        "„Koje je Vaše radno vreme ove nedelje?“",
        "„Imate li slobodan termin u utorak popodne?“",
        "„Imam hitan problem i potreban mi je povratni poziv.“",
      ],
      privacyNote: "Zvuk počinje tek kada kliknete na Započni poziv i odobrite mikrofon.",
    },
    control: {
      heading: "Vi kontrolišete svaki poziv",
      body: "RINGTOZ obavlja rutinske razgovore dok Vi određujete šta zna, šta zakazuje i kada preuzima čovek.",
      imageAlt:
        "RINGTOZ kontrolna tabla sa metrikama poziva, predstojećim terminima i nedavnim pozivima",
      cards: [
        {
          title: "Menjajte uputstva u svakom trenutku",
          description:
            "Ažurirajte usluge, cene, pravila i uputstva čim se nešto promeni u Vašem poslu.",
          icon: Pencil,
        },
        {
          title: "Pregledajte sve pozive na jednom mestu",
          description:
            "Snimci, transkripti, rezimei i zakazani termini stoje zajedno za brz rad tima.",
          icon: History,
        },
      ],
    },
    pricing: {
      heading: "Jasni paketi koji prate rast Vašeg poslovanja",
      body: "Počnite besplatno uz 30 minuta razgovora mesečno i broj tokom 14 dana, pa pređite na Starter ili Pro kada obim poziva poraste.",
      badge: "Najpopularniji",
      viewDetails: "Uporedite sve detalje paketa",
      note: "Za početak nije potrebna kreditna kartica.",
    },
    developers: {
      heading: "Spremno i za agencije, partnere i razvojne timove",
      body: "Pokrenite sopstvenu white-label AI recepcioner uslugu ili postavite platformu otvorenog koda na svoje servere uz API, CLI i MCP.",
      whiteLabelTitle: "White-label platforma za agencije",
      whiteLabelBody: "Nastupajte pod svojim domenom i brendom, kreirajte pakete minuta i naplaćujte klijentima direktno kroz Stripe Connect.",
      whiteLabelCta: "Istražite white-label",
      selfHostedTitle: "Otvoreni kod, sopstveni hosting, API i MCP",
      selfHostedBody: "Postavite MIT platformu na sopstvenu infrastrukturu, automatizujte kroz v1 REST API i CLI ili povežite agente putem MCP protokola.",
      selfHostedCta: "Vodič za samostalni hosting",
      apiCta: "API i MCP",
    },
    openSource: {
      heading: "Otvoreni kod. Hostujte sami ili koristite RINGTOZ Cloud.",
      body: "Pokrenite RINGTOZ na sopstvenim serverima i čuvajte snimke i podatke klijenata u svojoj infrastrukturi.",
      selfHostedCta: "O samostalnom hostovanju",
    },
  },
} satisfies Record<Locale, unknown>

export { CheckCircle2 }

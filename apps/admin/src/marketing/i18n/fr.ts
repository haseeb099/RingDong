import { featurePageRoutes } from "@/marketing/lib/feature-pages"
import type { LandingMessages } from "@/marketing/i18n/types"

export const fr = {
  common: {
    home: "Accueil",
    tryFree: "Essayer gratuitement",
    viewPricing: "Voir les tarifs",
    seePricing: "Voir les tarifs",
    startFree: "Commencer gratuitement",
    contactUs: "Nous contacter",
    noCreditCard: "Aucune carte bancaire requise",
    cancelAnytime: "Annulation possible à tout moment",
    noCreditCardCancelAnytime:
      "Aucune carte bancaire requise. Annulation possible à tout moment.",
    commonQuestions: "Questions fréquentes",
    relatedResources: "Ressources liées",
    featured: "À la une",
    latestBlogPosts: "Derniers articles",
    productResources: "Ressources produit",
    readComparison: "Lire la comparaison",
    viewSolution: "Voir la solution",
    seeFullFeatureList: "Voir toutes les fonctionnalités",
  },
  setupPrompts: {
    title: "Laissez votre assistant IA s'en charger",
    intro:
      "Copiez un prompt et collez-le dans votre assistant. Il lit notre documentation, vous montre un plan et s'arrête quand il a besoin de vous.",
    copy: "Copier le prompt",
    copied: "Copié",
    blocked: "Votre navigateur a bloqué la copie. Copiez le prompt ici :",
  },
  routes: {
    ...featurePageRoutes("fr"),
    "/": {
      title: "RingDong | Réceptionniste IA open source",
      description:
        "RingDong est le réceptionniste IA open source qui répond aux appels, qualifie les demandes, planifie des rendez‑vous et transfère les urgences 24/7.",
    },
    "/features/": {
      title: "Fonctionnalités de réceptionniste IA",
      description:
        "Découvrez comment RingDong répond aux appels, qualifie les demandes, planifie les rendez-vous, envoie des notifications SMS et transfère les urgences.",
    },
    "/pricing/": {
      title: "Tarifs de réceptionniste IA pour petites entreprises",
      description:
        "Comparez les forfaits Free, Starter, Pro et Enterprise de RingDong, avec minutes vocales, facturation annuelle, notifications SMS et tarifs de dépassement.",
    },
    "/pricing/self-hosted/": {
      title: "Tarifs de la réceptionniste IA auto-hébergée | RingDong",
      description:
        "Auto-hébergez gratuitement la réceptionniste IA de RingDong avec toutes ses fonctions, ou ajoutez le Support Premium ou Enterprise par courriel ou Slack.",
    },
    "/solutions/": {
      title: "Solutions de réceptionniste IA | RingDong",
      description:
        "Explorez les solutions RingDong pour répondre au téléphone, prendre des rendez‑vous, couvrir les appels hors horaires et servir les équipes de services.",
    },
    "/solutions/ai-phone-answering/": {
      title: "Réponse téléphonique IA pour petites entreprises",
      description:
        "Répondez aux appels 24/7 avec RingDong, recueillez les détails, planifiez les rendez-vous et transférez les demandes urgentes à la bonne personne.",
    },
    "/solutions/ai-appointment-scheduler/": {
      title: "Planificateur de rendez‑vous IA pour petites entreprises",
      description:
        "Planifiez des rendez-vous pendant les appels avec RingDong, vérifiez les disponibilités, recueillez les détails et envoyez les confirmations.",
    },
    "/solutions/ai-receptionist-for-home-services/": {
      title: "Réceptionniste IA pour services à domicile | RingDong",
      description:
        "RingDong répond aux appels de CVC, plomberie, électricité, toiture et autres services pendant que vos équipes travaillent sur le terrain.",
    },
    "/missed-call-revenue-calculator/": {
      title: "Calculateur de revenu perdu par appels manqués | RingDong",
      description:
        "Estimez le revenu hebdomadaire, mensuel et annuel à risque lorsque votre entreprise manque des appels prêts à réserver.",
    },
    "/blog/": {
      title: "Blog et mises à jour produit RingDong",
      description:
        "Mises à jour produit et guides pratiques sur les réceptionnistes IA, la réponse téléphonique, la prise de rendez‑vous et l’automatisation des appels.",
    },
    "/changelog/": {
      title: "Journal RingDong du réceptionniste IA",
      description:
        "Suivez les versions RingDong : réception téléphonique IA, tableau de bord, réservation, intégrations de téléphonie et nouveaux flux de travail.",
    },
    "/docs/api/": {
      title: "Documentation API publique RingDong",
      description:
        "Explorez les endpoints publics RingDong, les métadonnées OpenAPI, le statut, les graphes JSON-LD, le flux RSS et les ressources Markdown.",
    },
    "/privacy/": {
      title: "Politique de confidentialité - RingDong",
      description:
        "Politique de confidentialité de RingDong, couvrant appels, SMS, consentement, rendez‑vous, comptes, facturation, analytique et support.",
    },
    "/cookie-policy/": {
      title: "Politique relative aux cookies - RingDong",
      description:
        "Politique relative aux cookies de RingDong, couvrant cookies nécessaires, stockage analytique, contrôles navigateur et préférences cookies.",
    },
    "/terms/": {
      title: "Conditions d'utilisation - RingDong",
      description:
        "Conditions d’utilisation de RingDong, plateforme de réceptionniste IA pour appels, alertes SMS, prise de rendez‑vous et transferts d’appels.",
    },
    "/search/": {
      title: "Recherche - RingDong",
      description:
        "Recherchez dans les pages RingDong, les articles, les ressources produit, les tarifs et la documentation publique.",
    },
    "/features/mcp/": {
      title: "Serveur MCP de réceptionniste IA pour Claude et ChatGPT | RingDong",
      description:
        "Connectez Claude, ChatGPT, Cursor ou VS Code au serveur MCP de réceptionniste IA de RingDong. Consultez vos appels, réservez et modifiez contacts et heures.",
    },
    "/white-label/": {
      title: "Réceptionniste IA open source en marque blanche | RingDong",
      description:
        "Revendez une réceptionniste IA en marque blanche sous le nom et le domaine de votre agence. Facturez vos clients sur votre Stripe et commencez gratuitement.",
    },
    "/affiliate-program/": {
      title: "Programme d'affiliation RingDong | 20 % de commission",
      description:
        "Recommandez les forfaits RingDong : recevez 20 % pendant 12 mois, offrez 5 % de réduction et obtenez des paiements PayPal mensuels.",
    },
    "/404/": {
      title: "Page introuvable - RingDong",
      description:
        "La page RingDong demandée est introuvable. Lancez une recherche ou revenez à l’accueil.",
    },
  },
} satisfies LandingMessages

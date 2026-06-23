// Small static seed for the public-page Vera assistant overlay.
// Extracted from data/fakeData.ts (deleted) in Phase 1.9.

export const publicAssistantRoutes = [
  {
    id: "home",
    label: "Home",
    to: "/",
    description:
      "Overview of colo operations, AI workflows, and security model.",
    keywords: ["home", "overview", "what is this", "learn more", "main page"]
  },
  {
    id: "pricing",
    label: "Pricing",
    to: "/pricing",
    description: "Review plans, managed support, and infrastructure add-ons.",
    keywords: [
      "pricing",
      "price",
      "cost",
      "billing",
      "plan",
      "plans",
      "quote cost"
    ]
  },
  {
    id: "order",
    label: "Start order",
    to: "/order",
    description:
      "Quote rack space, power, bandwidth, and onboarding footprint.",
    keywords: [
      "order",
      "quote",
      "rack",
      "power",
      "bandwidth",
      "colo",
      "colocation",
      "deploy",
      "deployment"
    ]
  },
  {
    id: "signin",
    label: "Sign in",
    to: "/login",
    description: "Access an existing workspace or continue a saved flow.",
    keywords: [
      "sign in",
      "signin",
      "log in",
      "login",
      "workspace",
      "account access",
      "support ticket"
    ]
  },
  {
    id: "signup",
    label: "Sign up",
    to: "/signup",
    description: "Create an account and begin onboarding.",
    keywords: [
      "sign up",
      "signup",
      "register",
      "create account",
      "new account",
      "onboarding",
      "get started"
    ]
  }
] as const;

export const publicAssistantPromptPresets = [
  {
    id: "choose-plan",
    title: "Help me choose a plan",
    subtitle: "rack, power, and managed support",
    prompt:
      "Help me choose the right colo plan based on rack space, power, and support needs."
  },
  {
    id: "pricing",
    title: "Explain pricing",
    subtitle: "plans, add-ons, and support",
    prompt:
      "Explain the pricing model, including managed support, bandwidth, and remote hands."
  },
  {
    id: "order",
    title: "Start a colo order",
    subtitle: "quote the footprint and next steps",
    prompt:
      "I want to start a colo order and understand the next onboarding steps."
  },
  {
    id: "onboarding",
    title: "Guide onboarding",
    subtitle: "account setup and workspace access",
    prompt:
      "Guide me through onboarding, account setup, and how I access the customer workspace."
  }
] as const;

export const publicAssistantSeedMessages = [
  {
    id: "public-assistant-1",
    role: "assistant",
    author: "Colo AI",
    text: "I can answer onboarding questions, explain pricing, and send you directly into the right flow for ordering or workspace access.",
    routeIds: ["pricing", "order"] as const
  }
] as const;

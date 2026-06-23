// Demo accounts for the prototype theme switcher.
// Extracted from data/fakeData.ts (deleted) in Phase 1.9.
// Renamed: fakeAccounts -> prototypeThemeAccounts (no longer "fake" — just demo data).

export const prototypeThemeAccounts = [
  {
    role: "customer",
    name: "Avery Chen",
    detail: "Northstar Labs customer workspace and live support history"
  },
  {
    role: "employee",
    name: "Mira Patel",
    detail: "Internal operations queue and customer support workflows"
  },
  {
    role: "admin",
    name: "Sam Rivera",
    detail: "Customer approvals, billing review, and escalation management"
  },
  {
    role: "sysadmin",
    name: "Noah Kim",
    detail: "System settings, backups, cron jobs, and integrations"
  }
] as const;

/**
 * Fixed, non-database-managed identities for the login screen.
 * Gyms and staff members live in the database (see prisma/seed.ts) and can be
 * edited by owners; the owner/admin names and gyms below are intentionally
 * fixed constants since they are tied to the login passwords, not day-to-day data.
 */
export const OWNER_NAMES = ["Stella", "Giannis"] as const;
export const ADMIN_NAMES = ["KK"] as const;

export const GYM_NAMES = ["LA Elite Fitness", "Power House"] as const;

export const ACTIVITY_TYPES = [
  { value: "PT", label: "PT" },
  { value: "GROUP", label: "Group" },
  { value: "REFORMER", label: "Reformer" },
  { value: "KIDS", label: "Kids" },
] as const;

export const TRANSACTION_TYPES = [
  { value: "INCOME", label: "Income" },
  { value: "COST", label: "Cost" },
] as const;

/** Common income/cost categories offered as suggestions; owners can type any custom category too. */
export const SUGGESTED_INCOME_CATEGORIES = [
  "Memberships",
  "PT packages",
  "Group classes",
  "Reformer classes",
  "Kids classes",
  "Personal training (drop-in)",
  "Retail / products",
  "Other income",
];

export const SUGGESTED_COST_CATEGORIES = [
  "Rent",
  "Utilities",
  "Staff wages",
  "Equipment",
  "Maintenance",
  "Marketing",
  "Insurance",
  "Supplies",
  "Other cost",
];

// The apps a business has, with their icons. Names come from the database (group "apps"); English is APPS_EN below. Who may open which app comes from the
// database (my_access: the person's role, plus any override the owner set for them).

export type AppGroup = "work" | "admin";
// Where an app is in its life: Published = ready, Preview = early look, Beta = works but still tested, Future = not open yet (tile shown, cannot be opened).
export type AppStatus = "published" | "preview" | "beta" | "future";

export type AppDef = {
  key: string;
  group: AppGroup;
  palette: 0 | 1 | 2;
  icon: string;
  status: AppStatus;
  unbuilt?: boolean;   // not built yet: kept for permissions, hidden from the tiles
  everyone?: boolean;  // open to every active member, with no role setting (the Me app)
};

export const APPS: AppDef[] = [
  { key: "me", status: "beta", group: "work", palette: 1, everyone: true, icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" },
  { key: "contacts", status: "preview", group: "work", palette: 0, icon: "M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M8.5 17.5a3.5 3.5 0 0 1 7 0" },
  { key: "sales", status: "preview", group: "work", palette: 1, icon: "M6 2h12v20l-3-2-3 2-3-2-3 2z M9 7h6 M9 11h6 M9 15h4" },
  { key: "inventory", status: "preview", group: "work", palette: 2, icon: "M21 8l-9-5-9 5 9 5 9-5z M3 8v8l9 5 9-5V8 M12 13v8" },
  { key: "employees", status: "preview", group: "work", palette: 0, icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8" },
  { key: "reports", status: "future", group: "work", palette: 1, icon: "M5 20V11 M11 20V5 M17 20v-7 M3 20h18" },
  { key: "users", status: "published", group: "admin", palette: 2, icon: "M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z M9 12l2 2 4-4" },
  { key: "settings", status: "future", group: "admin", unbuilt: true, palette: 0, icon: "M4 6h9 M17 6h3 M4 12h3 M11 12h9 M4 18h11 M19 18h1 M15 4v4 M9 10v4 M17 16v4" },
  { key: "subscription", status: "published", group: "admin", palette: 1, icon: "M3 6h18v12H3z M3 10h18 M7 15h4" },
];

export const APPS_EN = {
  me_name: "Me", me_desc: "Check in, leave, KPIs and letters",
  contacts_name: "Contacts", contacts_desc: "Customers and suppliers",
  sales_name: "Sales", sales_desc: "Orders and receipts",
  inventory_name: "Inventory", inventory_desc: "Products and stock",
  employees_name: "Employees", employees_desc: "Staff records and teams",
  reports_name: "Reports", reports_desc: "Sales and stock numbers",
  users_name: "Users & roles", users_desc: "Who can sign in and what they can do",
  settings_name: "Settings", settings_desc: "Business details and apps",
  subscription_name: "Subscription", subscription_desc: "Plan and free trial",
};

// The name and the one-line description of an app, in the person's language.
export function appLabel(a: { key: string }, text: Record<string, string>): [string, string] {
  return [text[`${a.key}_name`] ?? a.key, text[`${a.key}_desc`] ?? ""];
}

export type AppAccess = Record<string, { view: string; create: string; edit: string; del: string }>;

// An app shows in the launcher, and its page opens, when View is anything but None.
// The Me app is open to everyone who is an active member.
export function canOpen(access: AppAccess, key: string) {
  if (APPS.some((a) => a.key === key && a.everyone)) return true;
  const v = access[key]?.view;
  return !!v && v !== "none";
}

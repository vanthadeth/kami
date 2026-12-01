// The apps a business can open from its launcher, and which roles may see each one.
// Only the "owner" role exists in the database today; the other roles are ready for the team feature.
// Anyone with an unknown role is treated as staff (the fewest apps).

export type AppRole = "owner" | "manager" | "staff";
export type AppGroup = "work" | "admin";

export type AppDef = {
  key: string;
  group: AppGroup;
  roles: AppRole[];
  palette: 0 | 1 | 2;
  icon: string;
  en: [string, string];
  km: [string, string];
};

export function appRole(role: string | null | undefined): AppRole {
  if (role === "owner") return "owner";
  if (role === "manager" || role === "admin") return "manager";
  return "staff";
}

export const APPS: AppDef[] = [
  { key: "contacts", group: "work", roles: ["owner", "manager", "staff"], palette: 0, icon: "M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M8.5 17.5a3.5 3.5 0 0 1 7 0", en: ["Contacts", "Customers and suppliers"], km: ["ទំនាក់ទំនង", "អតិថិជន និងអ្នកផ្គត់ផ្គង់"] },
  { key: "sales", group: "work", roles: ["owner", "manager", "staff"], palette: 1, icon: "M6 2h12v20l-3-2-3 2-3-2-3 2z M9 7h6 M9 11h6 M9 15h4", en: ["Sales", "Orders and receipts"], km: ["ការលក់", "ការបញ្ជាទិញ និងបង្កាន់ដៃ"] },
  { key: "inventory", group: "work", roles: ["owner", "manager", "staff"], palette: 2, icon: "M21 8l-9-5-9 5 9 5 9-5z M3 8v8l9 5 9-5V8 M12 13v8", en: ["Inventory", "Products and stock"], km: ["ស្តុកទំនិញ", "ផលិតផល និងស្តុក"] },
  { key: "employees", group: "work", roles: ["owner", "manager"], palette: 0, icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8", en: ["Employees", "Staff records and teams"], km: ["បុគ្គលិក", "កំណត់ត្រាបុគ្គលិក និងក្រុម"] },
  { key: "reports", group: "work", roles: ["owner", "manager"], palette: 1, icon: "M5 20V11 M11 20V5 M17 20v-7 M3 20h18", en: ["Reports", "Sales and stock numbers"], km: ["របាយការណ៍", "តួលេខការលក់ និងស្តុក"] },
  { key: "users", group: "admin", roles: ["owner"], palette: 2, icon: "M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z M9 12l2 2 4-4", en: ["Users & roles", "Who can sign in and what they can do"], km: ["អ្នកប្រើ និងតួនាទី", "អ្នកណាអាចចូល និងអាចធ្វើអ្វីបាន"] },
  { key: "settings", group: "admin", roles: ["owner"], palette: 0, icon: "M4 6h9 M17 6h3 M4 12h3 M11 12h9 M4 18h11 M19 18h1 M15 4v4 M9 10v4 M17 16v4", en: ["Settings", "Business details and apps"], km: ["ការកំណត់", "ព័ត៌មានអាជីវកម្ម និងកម្មវិធី"] },
  { key: "subscription", group: "admin", roles: ["owner", "manager"], palette: 1, icon: "M3 6h18v12H3z M3 10h18 M7 15h4", en: ["Subscription", "Plan and free trial"], km: ["ការជាវ", "គម្រោង និងការសាកល្បង"] },
];

export function appsFor(role: AppRole) {
  return APPS.filter((a) => a.roles.includes(role));
}

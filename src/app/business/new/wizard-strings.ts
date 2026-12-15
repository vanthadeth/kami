// Text for the create business wizard. English is the master text; other languages come from the database (group "wizard").
export const WIZARD_EN = {
  back: "Back", cancel: "Cancel", next: "Next", needType: "Choose a business type to continue.", needName: "Enter your business name to continue.", startTrial: "Start free trial", creating: "Creating…", opening: "Opening, please wait.",
  newTitle: "Create your business",
  stepOf: "Step {n} of 4 · {l}", progress: "Progress",
  stepShort: ["Type", "Details", "Currency", "Review"],
  stepLong: ["Business type", "Name and time zone", "Main currency", "Review"],
  typeTitle: "What kind of business is it?", typeSub: "We use this to suggest the right apps. You can change it later.",
  typeLabel: "Business type",
  types: { food: "Food and drink", retail: "Retail shop", beauty: "Beauty and salon", service: "Services", wholesale: "Wholesale", other: "Other" },
  detailsTitle: "Name and time zone", detailsSub: "You can change the name and time zone later in Settings.",
  nameLabel: "Business name", namePlaceholder: "e.g. Sokha Coffee", tzLabel: "Time zone",
  curTitle: "Main currency", curSub: "Prices, reports and totals use this currency.",
  curLabel: "Main currency", curSearch: "Search currency", mostUsed: "Most used", otherCur: "All currencies", noCur: "No currency found",
  curNote: "The main currency cannot be changed after you create the business. You can add more currencies later in Business settings.",
  reviewTitle: "Check and confirm", reviewSub: "Make sure everything looks right. Your free trial starts when you tap the button.",
  edit: "Edit", editOf: "Edit {x}", lockedNote: "Cannot be changed later",
  trialTitle: "Free trial · 90 days", trialRange: "From {a} to {b}. No card needed.",
  doneTitle: "{n} is ready", goBiz: "Go to business", seeAll: "See all businesses",
};

export type WizardStrings = typeof WIZARD_EN;

// Words this page shares with other pages, translated once in the Common group.
export const WIZARD_SHARED: Record<string, string> = {
  cancel: "common.cancel", opening: "common.opening", edit: "common.edit", stepShort_1: "common.details", types_other: "common.other",
};

export const TYPE_ICONS: Record<string, string> = {
  food: "M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z M17 10h1.5a2.5 2.5 0 0 1 0 5H17 M8 3v2 M12 3v2",
  retail: "M5 8h14l-1 12H6L5 8z M9 8V6a3 3 0 0 1 6 0v2",
  beauty: "M9 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0z M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0z M8.1 8.1L20 20 M8.1 15.9L20 4",
  service: "M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2 M3 13h18",
  wholesale: "M3 7l9-4 9 4v10l-9 4-9-4V7z M3 7l9 4 9-4 M12 11v10",
  other: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
};

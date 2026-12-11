// Text for the create business wizard. The Khmer is a first draft; a native speaker should check it.
import type { LangId } from "../../login/strings";

export const WIZARD_STRINGS = {
  en: {
    back: "Back", cancel: "Cancel", next: "Next", needType: "Choose a business type to continue.", needName: "Enter your business name to continue.", startTrial: "Start free trial", creating: "Creating…", opening: "Opening, please wait.",
    newTitle: "Create your business",
    stepOf: (n: number, l: string) => `Step ${n} of 4 · ${l}`, progress: "Progress",
    stepShort: ["Type", "Details", "Currency", "Review"],
    stepLong: ["Business type", "Name and time zone", "Main currency", "Review"],
    typeTitle: "What kind of business is it?", typeSub: "We use this to suggest the right apps. You can change it later.",
    typeLabel: "Business type",
    types: { food: "Food and drink", retail: "Retail shop", beauty: "Beauty and salon", service: "Services", wholesale: "Wholesale", other: "Other" } as Record<string, string>,
    detailsTitle: "Name and time zone", detailsSub: "You can change the name and time zone later in Settings.",
    nameLabel: "Business name", namePlaceholder: "e.g. Sokha Coffee", tzLabel: "Time zone",
    curTitle: "Main currency", curSub: "Prices, reports and totals use this currency.",
    curLabel: "Main currency", curSearch: "Search currency", mostUsed: "Most used", otherCur: "All currencies", noCur: "No currency found",
    curNote: "The main currency cannot be changed after you create the business. You can add more currencies later in Business settings.",
    reviewTitle: "Check and confirm", reviewSub: "Make sure everything looks right. Your free trial starts when you tap the button.",
    edit: "Edit", editOf: (x: string) => `Edit ${x}`, lockedNote: "Cannot be changed later",
    trialTitle: "Free trial · 90 days", trialRange: (a: string, b: string) => `From ${a} to ${b}. No card needed.`,
    doneTitle: (n: string) => `${n} is ready`, goBiz: "Go to business", seeAll: "See all businesses",
  },
  km: {
    back: "ត្រឡប់", cancel: "បោះបង់", next: "បន្ទាប់", needType: "ជ្រើសរើសប្រភេទអាជីវកម្មដើម្បីបន្ត។", needName: "បញ្ចូលឈ្មោះអាជីវកម្មដើម្បីបន្ត។", startTrial: "ចាប់ផ្តើមសាកល្បងឥតគិតថ្លៃ", creating: "កំពុងបង្កើត…", opening: "កំពុងបើក សូមរង់ចាំ។",
    newTitle: "បង្កើតអាជីវកម្មរបស់អ្នក",
    stepOf: (n: number, l: string) => `ជំហានទី ${n} នៃ ៤ · ${l}`, progress: "វឌ្ឍនភាព",
    stepShort: ["ប្រភេទ", "ព័ត៌មាន", "រូបិយប័ណ្ណ", "ពិនិត្យ"],
    stepLong: ["ប្រភេទអាជីវកម្ម", "ឈ្មោះ និងល្វែងម៉ោង", "រូបិយប័ណ្ណគោល", "ពិនិត្យ"],
    typeTitle: "តើជាអាជីវកម្មប្រភេទអ្វី?", typeSub: "យើងប្រើវាដើម្បីណែនាំកម្មវិធីដែលសមស្រប។ អ្នកអាចប្តូរវាពេលក្រោយ។",
    typeLabel: "ប្រភេទអាជីវកម្ម",
    types: { food: "អាហារ និងភេសជ្ជៈ", retail: "ហាងលក់រាយ", beauty: "សម្ផស្ស និងហាងសក់", service: "សេវាកម្ម", wholesale: "លក់ដុំ", other: "ផ្សេងៗ" } as Record<string, string>,
    detailsTitle: "ឈ្មោះ និងល្វែងម៉ោង", detailsSub: "អ្នកអាចកែឈ្មោះ និងល្វែងម៉ោងនៅពេលក្រោយក្នុងការកំណត់។",
    nameLabel: "ឈ្មោះអាជីវកម្ម", namePlaceholder: "ឧ. កាហ្វេសុខា", tzLabel: "ល្វែងម៉ោង",
    curTitle: "រូបិយប័ណ្ណគោល", curSub: "តម្លៃ របាយការណ៍ និងសរុប ប្រើរូបិយប័ណ្ណនេះ។",
    curLabel: "រូបិយប័ណ្ណគោល", curSearch: "ស្វែងរករូបិយប័ណ្ណ", mostUsed: "ប្រើច្រើនបំផុត", otherCur: "រូបិយប័ណ្ណទាំងអស់", noCur: "រកមិនឃើញរូបិយប័ណ្ណ",
    curNote: "រូបិយប័ណ្ណគោលមិនអាចផ្លាស់ប្តូរបានទេ បន្ទាប់ពីបង្កើតអាជីវកម្ម។ អ្នកអាចបន្ថែមរូបិយប័ណ្ណផ្សេងទៀតនៅពេលក្រោយក្នុងការកំណត់អាជីវកម្ម។",
    reviewTitle: "ពិនិត្យ និងបញ្ជាក់", reviewSub: "សូមប្រាកដថាអ្វីៗត្រឹមត្រូវ។ ការសាកល្បងឥតគិតថ្លៃចាប់ផ្តើម នៅពេលអ្នកចុចប៊ូតុង។",
    edit: "កែ", editOf: (x: string) => `កែ ${x}`, lockedNote: "មិនអាចប្តូរពេលក្រោយបានទេ",
    trialTitle: "សាកល្បងឥតគិតថ្លៃ · ៩០ ថ្ងៃ", trialRange: (a: string, b: string) => `ពី ${a} ដល់ ${b}។ មិនត្រូវការកាត។`,
    doneTitle: (n: string) => `${n} រួចរាល់ហើយ`, goBiz: "ទៅកាន់អាជីវកម្ម", seeAll: "មើលអាជីវកម្មទាំងអស់",
  },
} satisfies Record<LangId, unknown>;

export const TYPE_ICONS: Record<string, string> = {
  food: "M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z M17 10h1.5a2.5 2.5 0 0 1 0 5H17 M8 3v2 M12 3v2",
  retail: "M5 8h14l-1 12H6L5 8z M9 8V6a3 3 0 0 1 6 0v2",
  beauty: "M9 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0z M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0z M8.1 8.1L20 20 M8.1 15.9L20 4",
  service: "M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2 M3 13h18",
  wholesale: "M3 7l9-4 9 4v10l-9 4-9-4V7z M3 7l9 4 9-4 M12 11v10",
  other: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
};

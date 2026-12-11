import type { LangId } from "@/app/login/strings";

// Messages from the database and server actions are English. In Khmer we show the Khmer line for the
// common ones, and a plain Khmer fallback for the rest. (Khmer copy is a draft, needs a native check.)
const KM: [RegExp, string][] = [
  [/already exists/i, "ឈ្មោះនេះមានរួចហើយ។"],
  [/Enter a (shorter )?name|Enter your name|Enter a role name|Enter a position/i, "សូមបញ្ចូលឈ្មោះ។"],
  [/Enter a name, relationship|Enter both a name/i, "សូមបញ្ចូលឈ្មោះ ទំនាក់ទំនង និងលេខទូរស័ព្ទ។"],
  [/real phone number/i, "សូមបញ្ចូលលេខទូរស័ព្ទពិតប្រាកដ។"],
  [/real date of birth/i, "សូមបញ្ចូលថ្ងៃកំណើតពិតប្រាកដ។"],
  [/10 letters or numbers/i, "លេខ KAMI ID មាន ១០ តួអក្សរ ឬលេខ។"],
  [/No one has that KAMI ID/i, "គ្មាននរណាមាន KAMI ID នេះទេ។"],
  [/already in this business/i, "ពួកគេស្ថិតក្នុងអាជីវកម្មនេះរួចហើយ។"],
  [/Only the owner|owner only|owner role is fixed|one owner|owner can't be changed/i, "មានតែម្ចាស់អាជីវកម្មទេដែលអាចធ្វើបាន។"],
  [/Move the people|Move or delete|Cancel the pending/i, "សូមផ្លាស់ទីមនុស្ស ឬលុបការអញ្ជើញដែលរង់ចាំជាមុនសិន។"],
  [/Built-in roles/i, "មិនអាចកែ ឬលុបតួនាទីដែលមានស្រាប់បានទេ។"],
  [/can't go further than View|Choose a level|None or All/i, "កម្រិតសិទ្ធិមិនត្រឹមត្រូវ។ សូមពិនិត្យម្ដងទៀត។"],
  [/belongs to the .* department|positions in this department/i, "មុខតំណែងនេះមិនមែនជារបស់នាយកដ្ឋានដែលបានជ្រើសទេ។"],
  [/expired or was already used|no longer available|No pending|Only a pending|No such invitation/i, "ការអញ្ជើញនេះផុតកំណត់ ឬមិនអាចប្រើបានទៀតទេ។"],
  [/does not exist|No such/i, "រកមិនឃើញធាតុនេះទេ។ សូមផ្ទុកទំព័រឡើងវិញ។"],
  [/already have this status/i, "ពួកគេមានស្ថានភាពនេះរួចហើយ។"],
  [/too long|Enter a shorter/i, "ឈ្មោះវែងពេក។ សូមប្រើឲ្យខ្លី។"],
  [/Choose a (business type|time zone|currency)/i, "សូមជ្រើសរើសជម្រើសមួយ។"],
  [/Enter your business name|needs a name/i, "សូមបញ្ចូលឈ្មោះអាជីវកម្មរបស់អ្នក។"],
  [/not signed in|sign in/i, "សូមចូលគណនីម្ដងទៀត។"],
];
const KM_FALLBACK = "មានបញ្ហា។ សូមព្យាយាមម្ដងទៀត។";

export function localizeError(message: string, lang: LangId): string {
  if (lang !== "km") return message;
  return KM.find(([re]) => re.test(message))?.[1] ?? KM_FALLBACK;
}

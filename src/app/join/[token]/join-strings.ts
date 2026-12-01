// Text for the invite link page. The Khmer is a first draft.
import type { LangId } from "../../login/strings";

export const JOIN_STRINGS = {
  en: {
    title: (biz: string) => `Join ${biz}`, sub: (role: string) => `You were invited to join as ${role}. Check the details, then accept.`,
    alreadySub: "You are already in this business.",
    business: "Business", role: "Role", position: "Position", department: "Department", expires: "Link expires",
    badTitle: "This link doesn’t work", badSub: "It may have expired, or it was already used. Ask the owner for a new link.",
    goHome: "Go to my businesses",
  },
  km: {
    title: (biz: string) => `ចូលរួម ${biz}`, sub: (role: string) => `អ្នកត្រូវបានអញ្ជើញឱ្យចូលរួមជា ${role}។ ពិនិត្យព័ត៌មាន ហើយព្រមទទួល។`,
    alreadySub: "អ្នកស្ថិតក្នុងអាជីវកម្មនេះរួចហើយ។",
    business: "អាជីវកម្ម", role: "តួនាទី", position: "មុខតំណែង", department: "នាយកដ្ឋាន", expires: "តំណផុតកំណត់",
    badTitle: "តំណនេះមិនដំណើរការ", badSub: "វាអាចផុតកំណត់ ឬត្រូវបានប្រើរួចហើយ។ សូមសុំតំណថ្មីពីម្ចាស់។",
    goHome: "ទៅអាជីវកម្មរបស់ខ្ញុំ",
  },
} satisfies Record<LangId, unknown>;

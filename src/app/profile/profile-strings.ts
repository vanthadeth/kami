// Text for the My profile page. {n} is filled in by the page. English is the master text; other languages come from the database (group "profile").
export const PROFILE_EN = {
  opening: "Opening, please wait.", back: "Back", title: "My profile",
  sub: "Only you can see these details.",
  about: "About me", name: "Full name", namePh: "Your full name",
  gender: "Gender", genderPh: "Choose", genders: { female: "Female", male: "Male", other: "Other", private: "Prefer not to say" } as Record<string, string>,
  dob: "Date of birth", day: "Day", month: "Month", year: "Year",
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  showDob: "Show my date of birth to my team", showDobHint: "Off by default. Turn on to let owners and teammates see it.",
  emergency: "Emergency contacts", emergencySub: "Who should we call if something happens? Add up to two.",
  contact: "Contact {n}", cName: "Name", cNamePh: "Full name", cRel: "Relationship", relPh: "Choose", cPhone: "Phone number", cPhonePh: "e.g. 012 345 678",
  rels: { mother: "Mother", father: "Father", spouse: "Spouse or partner", sibling: "Brother or sister", child: "Son or daughter", relative: "Other relative", friend: "Friend", other: "Other" } as Record<string, string>,
  save: "Save changes", saving: "Saving, please wait.", saved: "Saved.", failed: "Something went wrong. Try again.",
  needName: "Enter your name.", needBoth: "Enter a name, relationship and phone number for each contact.", badPhone: "Enter a real phone number.", badDob: "Choose a real date of birth.",
  clear: "Clear",
};

export type ProfileStrings = typeof PROFILE_EN;

// Words this page shares with other pages, translated once in the Common group.
export const PROFILE_SHARED: Record<string, string> = {
  opening: "common.opening", back: "common.back", title: "common.myProfile", cName: "common.name",
  cPhone: "common.phone", saving: "common.saving", genders_other: "common.other", rels_other: "common.other",
};

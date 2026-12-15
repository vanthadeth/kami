// Text for the Me app (each person's own page). English is the master text; other languages come from the database (group "me").
export const ME_EN = {
  title: "Me", allApps: "All apps", opening: "Opening, please wait.", soon: "Coming soon", menu: "Me sections",
  home: "Home", attendance: "Attendance", attendanceShort: "Time", leave: "Leave", jd: "My JD", jdLong: "My job description",
  kpis: "My KPIs", kpisShort: "KPIs", letters: "Letters", payslips: "Payslips", payslipsShort: "Pay",
  hello: "Hello, {name}", noPosition: "No position yet",
  today: "Today", checkSoon: "Check in and check out will be here soon.",
  attendanceDesc: "Check in and out, and see your attendance history.",
  leaveDesc: "Request leave, see your balance and your past requests.",
  jdDesc: "Read the duties and requirements of your position.",
  kpisDesc: "See your KPI targets, results and history.",
  lettersDesc: "Warning letters, appreciation letters and rewards from the business.",
  payslipsDesc: "See your payslips by month.",
  notBuilt: "This part is not built yet.",
};

export type MeStrings = typeof ME_EN;

// Words this page shares with other pages, translated once in the Common group.
export const ME_SHARED: Record<string, string> = {
  opening: "common.opening", allApps: "common.allApps", soon: "common.comingSoon",
};

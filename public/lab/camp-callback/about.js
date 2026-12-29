// What this prototype does, does not do, and where its facts come from.
export const ABOUT = {
  "key": "camp-callback",
  "co": "Getz Pharma",
  "demo": "Prototype with made-up data. Do not enter real patient details.",
  "works": [
    "Record a person only when they agree to be called.",
    "Put readings of 180/120 or higher first and make them due the same day.",
    "Leave readings below 140/90 off the call list.",
    "Pass a person to the team lead after three unanswered calls.",
    "Check the day after a booked visit whether the person went.",
    "Give a script that asks about urgent symptoms and never suggests a medicine or a dose."
  ],
  "needs": [
    "HTTPS, daily backups and a tested restore.",
    "An agreed date for deleting records, and a named owner of the data.",
    "A check by a security specialist.",
    "A legal check on patient privacy in Pakistan.",
    "Approval of all medical text by a doctor, and of all Urdu by a medical translator."
  ],
  "never": [
    "Diagnosis or treatment advice",
    "Automatic messages",
    "Any link to a brand or a prescription"
  ],
  "assume": [
    "Getz does not already have a follow-up call list. Nobody has confirmed this.",
    "People at a camp will agree to a call, and will answer it.",
    "A partner clinic can see the people who are called."
  ],
  "sources": [
    [
      "Getz Pharma held \"more than 50 free health screening camps in 19 cities\" for World Heart Day, and more than 10,000 adults were checked.",
      "https://www.nation.com.pk/03-Oct-2026/hypertension-affect-42-pc-pakistani-adults-experts"
    ],
    [
      "High blood pressure is diagnosed from readings of 140/90 or more on two different days, so one camp reading needs a second check.",
      "https://www.who.int/news-room/fact-sheets/detail/hypertension"
    ]
  ]
};

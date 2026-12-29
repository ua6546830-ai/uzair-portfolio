// What this prototype does, does not do, and where its facts come from.
export const ABOUT = {
  "key": "headache-diary",
  "co": "Hilton Pharma",
  "demo": "Prototype with made-up data. Do not enter real patient details.",
  "works": [
    "Ask only for the day, the hours, how bad it was and whether medicine was taken.",
    "Count two headaches on one day as one headache day.",
    "Always show the signs that need emergency care.",
    "Print one page for the month.",
    "Keep entries in the person's own browser."
  ],
  "needs": [
    "A named person who reviews the content, and a date for the next review.",
    "A check by a security specialist.",
    "A legal check on patient privacy in Pakistan.",
    "Approval of all medical text by a doctor, and of all Urdu by a medical translator."
  ],
  "never": [
    "Naming the type of headache",
    "Advice on any medicine",
    "Sending entries to a company"
  ],
  "assume": [
    "Patients will fill in one line on the day of a headache.",
    "Doctors want a one-page count more than a long story.",
    "Hilton does not already give patients an Urdu diary. Nobody has confirmed this."
  ],
  "sources": [
    [
      "WHO describes headache types by how long they last and how many days a month they come. It also lists headaches caused by taking too much headache medicine. A diary can record all three.",
      "https://www.who.int/news-room/fact-sheets/detail/headache-disorders"
    ]
  ]
};

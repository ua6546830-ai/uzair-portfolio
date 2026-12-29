// What this prototype does, does not do, and where its facts come from.
export const ABOUT = {
  "key": "refill-day",
  "co": "Dvago",
  "demo": "Prototype with made-up data. Do not enter real patient details.",
  "works": [
    "Add a customer only when they agree.",
    "Work out the last day from the tablets taken home and the number a day on the prescription.",
    "Pass the customer to the pharmacist when a medicine was stopped or changed.",
    "Never call again after \"do not call me\".",
    "Never say the medicine name before checking who is on the phone."
  ],
  "needs": [
    "HTTPS, daily backups and a tested restore.",
    "An agreed date for deleting records, and a named owner of the data.",
    "A check by a security specialist.",
    "A legal check on patient privacy in Pakistan.",
    "Approval of all medical text by a doctor, and of all Urdu by a medical translator."
  ],
  "never": [
    "Calculating or changing a dose",
    "Promoting a product",
    "Automatic refills"
  ],
  "assume": [
    "Some customers want a reminder.",
    "A branch has someone who can make a few calls a day."
  ],
  "sources": [
    [
      "I found no public refill call service on Dvago's website. That does not prove there is none.",
      "https://www.dvago.pk/blogs/medicine-authenticity-in-pakistan-and-how-dvago-plays-a-role"
    ]
  ]
};

// What this prototype does, does not do, and where its facts come from.
export const ABOUT = {
  "key": "ward-check",
  "co": "CCL Pharmaceuticals",
  "demo": "Prototype with made-up data. Do not enter real patient details.",
  "works": [
    "Cover person, medicine, dose, route, time and allergy.",
    "Use made-up patients and medicine names only.",
    "Include one case where everything is right.",
    "Say what to do when unsure: do not give it, ask."
  ],
  "needs": [
    "A named person who reviews the content, and a date for the next review.",
    "A check by a security specialist.",
    "A legal check on patient privacy in Pakistan.",
    "Approval of all medical text by a doctor, and of all Urdu by a medical translator."
  ],
  "never": [
    "Real doses",
    "Checking a real patient's order",
    "Replacing hospital rules"
  ],
  "assume": [
    "Nurses would use a card. I have not asked any.",
    "The hospital has no card of its own that conflicts with this one."
  ],
  "sources": [
    [
      "CCL held a medicine safety seminar in Lahore. The page has no date, so check when it was.",
      "https://dnd.com.pk/health/seminar-on-medication-safety-held-in-lahore/"
    ],
    [
      "WHO runs a global programme called Medication Without Harm.",
      "https://www.who.int/initiatives/medication-without-harm"
    ]
  ]
};

title: Seven rules I give AI coding tools before they build anything for health
search: 7 safety rules for building health tools with AI
short: Seven safety rules for building health software with AI coding tools, each with the project it comes from.
topic: Health AI
date: 2026-12-27
links: /work/amr-shield-pk | /writing/ai-eye-check-accuracy

I am a Pharm.D graduate. I can read a trial, but I cannot write a React app from memory. AI coding tools write most of the code in my projects. I choose the problem, set the rules and check the results.

That order matters more in health than anywhere else, because a confident wrong answer can reach a patient. These are the rules I set, each with the project it comes from.

## 1. Never guess a missing value

[Samjha Rx](https://samjha-rx.vercel.app/) turns a prescription into plain English, Urdu or Roman Urdu. If a dose is unclear, it goes to a pharmacist. If a dose is missing, the app says so. A blank is safe. A plausible number is not.

## 2. Refuse bad input

[Nigahban](/work/nigahban) checks a photo of the back of the eye for signs of diabetic damage. A dark or blurry photo gets no answer. It gets a request for another photo.

## 3. "Unsure" is a real output

Most demos have two results. A health tool needs three: yes, no, and I do not know. In Nigahban, unsure goes to an eye specialist, the same as serious.

## 4. The human confirms

[AMR-Shield PK](/work/amr-shield-pk) shows a doctor which antibiotics a patient has already taken. It warns and suggests. It cannot prescribe. The doctor presses the last button.

## 5. Use made-up patients

My demos run on invented people and invented samples, and they say so on screen. Real records do not belong in a prototype.

## 6. Keep data on the device when you can

Nigahban reads the photo on the device. It works without internet, and there is less to leak.

## 7. Publish the misses

Nigahban scored an AUC of 0.91 in an internal test on 7,026 photos. At the cut-off I plan to use, it catches about 76 of every 100 eyes that need a specialist. It misses about 24. Both numbers are on the same page.

## A stage label for every project

I also put one of four words on everything I build:

| Label | Meaning |
| --- | --- |
| Concept | Shows the idea. Some parts are simulated |
| Demo | Works, with made-up data |
| Prototype | Works, but real use is not proven yet |
| In use | People use it today |

None of my health builds says "In use" yet. That is the point of having the label.

What rule would you add? I would like to hear from people who have shipped software into a clinic.

All the builds are here: [my portfolio](/portfolio)

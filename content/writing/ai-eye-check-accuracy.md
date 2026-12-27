title: My AI eye check misses about 24 of every 100 eyes that need help. Here is why I publish that number
search: How accurate is an AI diabetic eye check? AUC explained
short: What an AUC of 0.91 means for a diabetic eye check: about 76 of 100 eyes caught, 24 missed, and the safety rules around it.
topic: Health AI
date: 2026-12-27
links: /work/nigahban | /writing/rules-for-ai-health-tools

I built a prototype called Nigahban. It looks at one photo of the back of the eye and says whether that eye should go to a specialist for diabetic eye disease. In an internal test on 7,026 photos it had never seen, it scored an AUC of 0.91.

That sounds excellent. It is also the number most likely to mislead you, so here is the rest of it.

## What does an AUC of 0.91 mean?

AUC measures how well a test ranks sick cases above healthy ones. It runs from 0.5, which is guessing, to 1.0, which is perfect. An AUC of 0.91 does not mean the tool is right 91% of the time.

To use a test you have to choose a cut-off. At the cut-off I plan to use, this is what happens:

- Of every 100 eyes that need a specialist, about 76 are caught and about 24 are missed.
- Of every 10 eyes that do not need a specialist, about 1 is flagged anyway.

![Chart of 100 eyes that need a specialist: 76 caught and 24 missed](/og/ai-eye-check-accuracy.jpg 1200x630)

## What would that look like at a pharmacy counter?

Here is a worked example. The 10% is my assumption, to keep the sums simple.

Say 1,000 people are checked and 100 of them need a specialist. The tool flags about 76 of those 100. It also flags about 90 of the 900 who are fine. So 166 people get a referral, and fewer than half of them turn out to need it. Another 24 go home with a clear result that is wrong.

That is why Nigahban is designed to refer people and never to diagnose them. A clear result cannot replace a proper eye exam.

## Why a pharmacy?

Diabetes can damage the back of the eye with no pain until sight is lost. About 34.5 million adults in Pakistan have diabetes, according to the [IDF Diabetes Atlas](https://diabetesatlas.org/data-by-location/country/pakistan). Many of them visit a pharmacy every month for medicine. Nobody at that counter owns the eye check.

## What are the safety rules?

I am a Pharm.D graduate, not a software engineer. Claude Code wrote most of the code. My part was choosing the problem, setting the rules and checking the results. These are the rules:

1. If the photo is too dark or blurry, refuse it and ask for another.
2. If the tool is unsure, send the person to an eye specialist.
3. If the result is serious, do the same, and draft the referral.
4. Follow up until the person has been seen.
5. Read the photo on the device, so it works without internet.

## What does it not prove?

This was an internal test, not an external validation. All the photos came from EyePACS, a screening data set from the United States. It has not been tested on Pakistani eyes. It is not registered with DRAP, Pakistan's medicines regulator. It is not a medical device.

The next question is whether it holds up on photos taken in Pakistan. If you run an eye clinic or a screening programme here and would like to look at that with me, I would be glad to hear from you.

The full case study, with the 100-eyes chart, is here: [Nigahban case study](/work/nigahban).

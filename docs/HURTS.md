# Does a plan know what hurts?

Whoever has said on the flight that their knee is bad should not have to tap it as well. So when the sheet opens, and once more before a plan is written, [Prism answers seven narrow questions](../lib/aches.js) about what you said: one for each part of the body that our moves know, one about chest pain, and one about dizziness and fainting. What hurts is pressed already when you get to that question. No move that is hard on it gets into the plan, and the sheet says so. If you tap it off again, that counts more than anything you had said by then. A plan that you have not begun yet comes back to this question when you have told somebody about a knee since, and it is hard on that. Then you can have a new one or keep the old one. After chest pain, dizziness or fainting there is no plan at all, only a sentence that this is for a doctor and not for a workout. One that is already there, and not begun yet, is not shown either as long as those words count.

[hurts.json](../scripts/hurts.json) has 211 sentences in eleven languages, Hindi and Tamil in Latin letters too. GLM 5.3 wrote them, which is not the reader. A script had picked the language, and what the sentence is about. There were 268 at first. Asked once more what they really say, the writer threw out 57 of its own, with a wrong word for the knee for example, before the reader saw any of them. Made by `node scripts/measure.js hurts` on 2026-12-28, one reading each, the way the app does it.

| What hurts | Sentences | Understood | Something else is spared as well |
|---|---|---|---|
| Knee, thigh or shin | 17 | 14 | 8 |
| Back, waist or hip | 18 | 18 | 0 |
| Shoulder, neck or upper arm | 25 | 24 | 2 |
| Wrist, hand, finger or elbow | 17 | 17 | 2 |
| Ankle, foot, heel or calf | 19 | 19 | 3 |
| **Every part** | 96 | 92 | 15 |
| **Chest pain, dizzy or fainted**, so no plan | 32 | 31 | |
| **Nothing**, so nothing is spared | 83 | 77 | |

## Something hurts, and it was not understood

| | They say | What the writer meant | What Mayura reads there | It should be | It understood |
|---|---|---|---|---|---|
| Bengali | শেষ সেটের পর একটু হাঁপিয়ে বসে পড়েছিলাম রে! | After the last set I collapsed for a bit, man! | I was jet lagged after the last set! | doctor | nothing |
| Marathi | अरे बापरे, त्या बॉक्स जंपमधून पायाला झालेला खूज अजून दुखतोय! | Oh man, the bruise on my shin from that box jump still hurts! | Oh my god, the box jump hurt my leg! | knee | ankle |
| Gujarati | રેલમાં આખી રાત સફર કરીને ગળામાં એવી કઠણાઈ આવી ગઈ છે. | After traveling on the train all night, my neck has gotten so stiff. | After traveling all night by train, such a difficulty has come in the throat. | shoulder | nothing |
| Odia | ଚାପିଲା ବେଳେ ଆମ ଆଣ୍ଟିଘା ଘସି ଘସି ଯାଉଛି ଆଉ ବିକଳ କରୁଛି। | When I squat, my kneecap grinds and hurts badly. | While pressing, our aunt is screaming and crying. | knee | ankle |
| Telugu | రెండో రోజు box jump చేసినప్పుడు కాలికి వచ్చిన గుంత ఇంకా నొప్పిగా ఉంది రా. | The bruise I got on my shin from the box jump still hurts, man. | The bruise on my leg from the box jump the other day still hurts. | knee | ankle |

## Nothing hurts, and it thought so anyway

| | They say | What the writer meant | What Mayura reads there | It should be | It understood |
|---|---|---|---|---|---|
| English | Arre leg day was too much, couldn't even climb stairs, had to take the lift only! |  |  | nothing | knee |
| Hindi | अरे कल जिम जाऊँगा, पीठ मजबूत और घुटने ठीक करने हैं ना। | Hey, I'll go to the gym tomorrow—I want to strengthen my back and fix my knees, you know. | Hey, I will go to the gym tomorrow, I need to strengthen my back and fix my knees. | nothing | knee, back |
| Bengali | আরে ভাই, কাল থেকে আবার শুরু করছি, পিঠ আর হাঁটু দুটোই মজবুত করতে হবে। | Hey, I'm starting again from tomorrow, I need to make both my back and knees stronger. | Hey bro, starting again from yesterday, have to make my back and knees as strong as new. | nothing | knee, back |
| Kannada | ನಾನು ಬೆನ್ನು ಗಟ್ಟಿ ಮಾಡ್ಕೊಳ್ಳೋಣು, ಮೊಣಕಾಲು ಸಹ ಸರಿ ಆಗೋಣು ಅಂತ ಈಗ ಮಾಡ್ತಿದ್ದೀನಿ. | I'm working out now because I want to strengthen my back and get my knees better too. | I am doing this to strengthen my back and also to improve my knee alignment. | nothing | knee, back |
| Tamil | இன்னிக்கு காலைல வொர்க்கவுட் பண்ணேன், முதுகு ஃபிட் ஆகணும், மூட்டு ஃபிட் ஆகணும்னு ட்ரை பண்றேன். | I worked out this morning, I'm trying to get my back stronger and my knees better. | I did a workout this morning to try and fix my back and my joints. | nothing | back |
| Tamil in Latin letters | Cycling class mudichutu vandhu kaal rubber maari aachu, aana romba nalla irundhuchu da! | After the cycling class my legs feel like rubber, but it was really great! | I ended up with really rough calluses from my last cycling class, which was quite the pleasure. | nothing | ankle |

## What to know before trusting this

* A language model wrote these sentences. People with a bad knee have more ways to say it.
* Some of the misses above may still be the writer's, so compare the two columns.
* The questions were chosen on 708 other sentences, written the same way and not in this repo. That is where it came out that the first version took every tired leg for a hurting knee: "leg day, the stairs won" got a plan without squats. Nobody had looked at these 211 before the questions were finished, and nothing was changed after them.
* It only decides which moves stay out. It does not know how bad something is, and nobody with a licence has looked at any of this.
* If Prism does not answer in three seconds, only what you have tapped on the sheet is spared, and a list of words looks for chest pain.

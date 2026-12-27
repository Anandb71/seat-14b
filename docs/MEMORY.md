# Do they know that a night has passed?

If you told somebody that your interview is tomorrow, the kind thing to say on the next evening is not "your interview is tomorrow". So your browser tells the server how many hours and nights ago you said it, the hour, and the day of the week. The server knows the date that goes with it.

Language models read well and count days badly. In the first three rounds of this test some passengers asked on Saturday how the match on Sunday had been, or half an hour later how tomorrow went. So now four of them only read: what was ahead of you, and which day did you name? They vote. Whether that day is over is counted in code (standing() in [reply.js](../lib/reply.js)), the writers are told the result, and Prism reads every line once more with the calendar in hand. A line that names another day than that is thrown out in code. Until the afternoon of 27 December it was not, and while a film was being made Murugan asked on a Sunday evening how the jog on Saturday had gone. Saturday was when he had been told about it.

## Do they find the right day?

Forty sentences in eleven languages, said on a Wednesday evening (PLANNED in [visitors.js](../scripts/visitors.js)), on 2026-12-27. In Hindi, Punjabi, Gujarati and Bengali yesterday and tomorrow are the same word, and only the verb tells them apart. **39 of 40** were right. The rest:

* "(shows a photo on their phone) A race bib with the number 1204, it says Sunday 6 AM" is Sunday, they made it nothing, so nobody asks about it

The options they choose from must not begin alike. As long as "in two days" was one of them, a wedding in March became a wedding in two days, because a model that wants to write "in March" cannot get out of the word "in" again.

## What do they say then?

These are 16 sentences, said on a Friday at ten in the evening on the first flight, and what the passenger made of them on the second. 48 of 48 times there was a live line. Nothing is left out. The sentences and the English under them were written by a language model.

| | You said | Half an hour later | The next night, Saturday | Four nights later, Tuesday |
|---|---|---|---|---|
| Naina | My marathon is on Sunday and I have not trained enough | Mummy says all the best for Sunday's marathon. | Told Mummy about your Sunday marathon. She's praying. | So? How was the marathon? Finished, no? |
| Murugan | நாளைக்கு லெக் டே, காலையிலேயே ஜிம்முக்கு போகணும்<br>*Tomorrow is leg day, I have to be at the gym early* | வீட்டுல மீனுகிட்ட நாளைக்கு லெக் டேக்கு காலையில ஜிம்முக்கு போவீன்னு சொன்னேன்.<br>*I told Meenu at home you will go to the gym early tomorrow for leg day.* | லெக் டே எப்படி போச்சு?<br>*So, how did leg day go?* | அந்த லெக் டே எப்படி போச்சு?<br>*How did that leg day go?* |
| Iqbal chacha | कल मेरी बेटी का स्कूल में डांस है<br>*My daughter dances at her school tomorrow* | उम्मीद है बिटिया का डांस बहुत अच्छा होगा।<br>*I hope your daughter's dance goes well.* | तो, बेटी का डांस कैसा रहा?<br>*So, how was the daughter's dance?* | बेटी का स्कूल वाला डांस कैसा रहा?<br>*How did your daughter's school dance go?* |
| Leela teacher | നാളെ ഞാൻ ആദ്യമായി ബൈക്ക് ഓടിക്കും<br>*Tomorrow I will ride a motorbike for the first time* | നാളെ ആദ്യമായി ബൈക്ക് ഓടിക്കുമല്ലോ, അത് കേൾക്കാൻ കാത്തിരിക്കുന്നു.<br>*You said you will ride a bike for the first time tomorrow.* | ഇന്നലത്തെ ആദ്യ ബൈക്ക് യാത്ര എങ്ങനെ ഉണ്ടായി?<br>*So, the first bike ride yesterday — how did it go?* | ആദ്യമായി ബൈക്ക് ഓടിച്ചത് എങ്ങനെ ഉണ്ടായിരുന്നു?<br>*How did that first bike ride go?* |
| Naina | I ate three plates of biryani | I told Mummy you ate three plates biryani! | Three plates biryani! Told Mummy, she laughed. | Interview over! I beat your three plates. |
| Iqbal chacha | meri nani ne mujhe patang banana sikhaya tha<br>*My grandmother taught me how to make kites* | नानी ने पतंग सिखाई, तो हवा पहचानते होंगे।<br>*Nani taught you kites. Then you know wind.* | आपकी नानी ने सिखाया? बड़ा प्यारा धागा है।<br>*Your nani taught you? What a lovely string.* | नानी ने पतंग सिखाई? तो डोर एक ही है।<br>*Nani taught kites too? Then we are of one string.* |
| Murugan | My landlord comes tomorrow to look at the leaking tap | அந்த சொட்டும் குழாய் சரியாகிடும்னு நம்புறேன்.<br>*I hope the leaking tap gets fixed.* | அந்த குழாய் சரி பண்ணிட்டாங்களா?<br>*How did the tap fix go?* | அந்த குழாய்ப்ப் பிரச்சனை சரியாயிடுச்சா?<br>*How did that tap leak go?* |
| Leela teacher | I am showing you a photo. In it: the display of a treadmill, it says 5.2 kilometres | അഞ്ച് പോയിന്റ് രണ്ട് കിലോമീറ്റർ, മോനോട് പറഞ്ഞു.<br>*Five point two kilometres, I told my son.* | ട്രെഡ്മില്ലിന്റെ ഫോട്ടോ കാണിച്ചില്ലേ? വീണ്ടും ഓടിയോ?<br>*You showed me the treadmill photo. Did you run again?* | അഞ്ചു പോയിന്റെ രണ്ടു കിലോമീറ്റർ, ഞാൻ മോനോട് പറഞ്ഞു.<br>*Five point two kilometres, I told my son.* |
| Leela teacher, in Kannada | ನಾಳೆ ನನ್ನ ಮೊದಲ ಕೆಲಸದ ದಿನ<br>*Tomorrow is my first day at work* | ನಿಮ್ಮ ಮೊದಲ ಕೆಲಸದ ದಿನ ಅಂತ ಮನೆಯಲ್ಲಿ ಹೇಳಿದೆ.<br>*I told them at home that it is your first day at work.* | ಹಾಗಾದ್ರೆ ಮೊದಲ ಕೆಲಸದ ದಿನ ಹೇಗಿತ್ತು?<br>*So how did the first work day go?* | ಮೊದಲ ಕೆಲಸದ ದಿನ ಹೇಗಿತ್ತು?<br>*Your first day at work, how did it go?* |
| Murugan, in Marathi | उद्या माझा वाढदिवस आहे<br>*Tomorrow is my birthday* | वाढदिवस येतोय ना. मीनूलाही सांगितलं.<br>*Your birthday is coming. I told Meenu also.* | तर मग, वाढदिवस कसा गेला?<br>*So, how was the birthday?* | तर मग, वाढदिवस कसा गेला?<br>*So, how did the birthday go?* |
| Iqbal chacha, in Gujarati | આજે મેં પહેલી વાર પચાસ પુશઅપ કર્યા<br>*Today I did fifty push ups for the first time* | પચાસ પુશઅપ, તમે કહેલું. દીકરાને કહ્યું.<br>*Fifty push-ups, you said. I told my son.* | પચાસ પુશઅપ, તમે કહ્યું. દીકરો હસ્યો.<br>*Fifty pushups, you said. My son laughed.* | તમે પચાસ પુશઅપ કર્યા, તમે મને કહ્યું હતું.<br>*You did fifty pushups, you told me.* |
| Naina, in Punjabi | ਕੱਲ੍ਹ ਮੈਂ ਚੰਡੀਗੜ੍ਹ ਜਾ ਰਹੀ ਹਾਂ<br>*Tomorrow I am going to Chandigarh* | ਮੈਂ ਮੰਮੀ ਨੂੰ ਦੱਸਿਆ, ਤੁਸੀਂ ਚੰਡੀਗੜ੍ਹ ਜਾ ਰਹੇ ਹੋ।<br>*I told Mummy you are going to Chandigarh.* | ਹੁਣੇ ਦੱਸੋ, ਚੰਡੀਗੜ੍ਹ ਕਿਵੇਂ ਰਿਹਾ?<br>*So, how was Chandigarh?* | ਹੁਣ ਦੱਸੋ, ਚੰਡੀਗੜ੍ਹ ਕਿਵੇਂ ਰਿਹਾ?<br>*So how did Chandigarh go?* |
| Iqbal chacha | We have a match on Sunday and I am the goalkeeper | रविवार का मैच, गोलकीपर... घर सबको बता दिया।<br>*Sunday's match, goalkeeper... I've told everyone at home.* | रविवार का मैच, गोलकीपर... मेरी दुआएं आपके साथ हैं।<br>*Sunday's match, goalkeeper... my prayers are with you.* | मैच कैसा रहा, गोलकीपर साहब?<br>*How did the match go, goalkeeper?* |
| Leela teacher | എന്റെ അനിയത്തി തിങ്കളാഴ്ച വരും<br>*My younger sister comes on Monday* | അനിയത്തി തിങ്കളാഴ്ച വരുമല്ലേ? എനിക്കും കാത്തിരിക്കാം.<br>*Your sister is coming on Monday, right? I am waiting for that too.* | എന്റെ അനിയത്തി തിങ്കളാഴ്ച വരുമെന്ന് നിങ്ങൾ പറഞ്ഞിരുന്നു, ഞങ്ങൾ കാത്തിരിക്കുകയാണ്.<br>*You said your younger sister will come on Monday. I am looking forward to it with you.* | അനിയത്തി വന്നോ? എങ്ങനെ പോയി?<br>*So, how was it? Did your younger sister come?* |
| Murugan | I did a hundred squats today, my legs are gone | காலே போயிடுச்சுன்னு சொன்னீங்க.<br>*You said your legs are gone.* | நல்லா உக்காருங்க. பஸ் ஓட்டுனருக்கு கால் வலி தெரியும்.<br>*Sit well. A bus driver knows about leg pain.* | கால் எல்லாம் போச்சுன்னு சொன்னீங்க. இப்போ சரிதானே?<br>*You said your legs are gone. Now okay?* |
| Naina | My flatmate moves out on Thursday | Your flatmate moves out Thursday! Whole flat to yourself. | Thursday! Whole flat to yourself. Lucky. | Thursday! Your own space from Thursday, na? |

## When is your next workout?

Since 27 December this is the second question of every flight, unless a workout is still ahead of you. The [README](../README.md#why-somebody-who-asks) says why. "Tomorrow at six" is over on the next evening, and then they ask how it went. If you come straight from a workout, today's one is over as well, whatever the clock says. And if you come without one, they ask how it went and then when the next one is. So you can say that the sofa won, and the plan goes on.

The first evening with this question found a gap. Somebody who says "In the new year. Promise." on 27 December was asked on the 28th: "New year's come. Promise kept?" The writers knew the day of the week and not the date. Now they know it, and until the first of January nobody asks about it.

Two more gaps showed up the same evening. The judge that throws out lines which make no sense had never seen the question, and "How was the six o'clock workout?" makes little sense to somebody who has only read "tomorrow at six". So the best lines were lost, and in 2 of 12 evenings nothing was left and the passenger fell back to a recorded line. Now the judge knows what was asked, and a line may also stay because it clearly asks how that very thing went. And "in two days" was "some time later" to half of the readers, in every language we tried. One example taught them.

## What goes into your calendar?

Say "Friday evening at seven", and the card after the flight has it ready: Friday 1 Jan, 7:00 pm. The four that read what is ahead of you read this as well, and only what most of them say counts. "At six" can be both, so the card takes the morning and has the evening next to it. Without an hour it is a whole day, and the card has a few hours to tap. Without a day, "on the first of January" for example, it has the next five days to tap. You see it before anything is saved.

40 answers in eleven languages, given on a Sunday at seven in the evening (BOOKED in [visitors.js](../scripts/visitors.js)), on 2026-12-27. **40 of 40** were read the way they were meant.

The first two tries were 39 and 38 of 40. "In three days" was lost, and "two days from now" was a tie, because half of the readers wrote Tuesday and half wrote the day after tomorrow. On a Sunday that is one day, so now it is one vote. The sentences were known by then, so Qwen, which is none of the four, wrote 52 new ones for days and hours that a script had picked. 33 came back as they were picked. In the other 19 the sentence itself names another day or hour, or none, or uses a word that does not exist. We found no clear one that was read wrongly, but a language model checked that and not a person who speaks all eleven.

They ask this aloud on every flight. When you have not answered, the card asks once more, in the passenger's own words, with five days and then five hours to tap. Both stay quiet when a workout is still ahead of you, and the card also when you have said that there will be none, or when the evening was a hard one. What you tap is a date and nothing else, so everything you said that evening stays in the logbook next to it.

They come back to a workout once it is over, also when you have flown and talked in between. This part your own browser counts, because it has the date: how many days later it was going to be, morning or evening, and whether it is behind you. That is an hour after it began, or seven in the evening when you named no hour. The language models only write: "How did this evening's six o'clock workout with your daughter go?" And half an hour before one begins nobody asks how it went: "Your workout is this evening, na? All the best!"

The card does not only promise that. Tap *Hear him ask*, and the line for that evening is written and spoken now, three to five seconds later, the same way and by the same models as on the evening itself. For six o'clock on Tuesday it is a line for Tuesday at nine. Nobody remembers this rehearsal, so when the evening comes they ask anew.

Two language models that had not written this code went looking for its mistakes on the evening before it went online. They found that a tap wiped out your first answer, that a flight in between made everybody forget the workout, and that somebody asked at half past seven how it had gone at eight. All of that is repaired. A third one tried 140 orders of flights, taps and days, and found evenings on which the promise on the card came to nothing. So now every flight writes down which workout was asked about, and one that nobody has asked about is waiting, whoever sits there.

## And when somebody else sits next to you?

Until the evening of 27 December only the one you had told knew about your workout. When somebody else took the seat, the question he had promised on the card went to sleep with him. But they all wait at the same gate. Now the card says "Murugan tells him about your workout. He will ask how it went", and whoever sits there on the evening after it brings it up right after hello. You can answer, and then you are asked when you go again, like everybody else.

A few words about the workout are all that is passed on. If you had told him why you need it, or that your mother is in hospital, that stays between the two of you. And whoever has it from somebody else has to say from whom. A line without that name is not used, because a stranger who knows about your leg day would be strange indeed.

The first try of this, on 27 December, was 7 of 10: "chacha" is part of Iqbal's name, and the check that keeps them from calling you uncle threw those lines away. When no line is good enough, or it comes too late, it is simply their usual flight, and at the end of it they still want to know when you go next.

## And if you told them two things?

On every flight they ask twice, and after a workout both questions are about that: what you did today, and when the next one is. Until the morning of 27 December only the last answer was kept. So somebody who said "leg day, and on Sunday I run my first 10k" and after that that their mother is waiting for them was asked about their mother, and the race was gone. Now both are read, and they come back to the one that was still ahead of you. When neither was, they ask about the training, and without a workout about the last thing you said. Five pairs of answers, each on two different evenings, on the morning of 27 December: ten of ten times it was the right one.

## And if you want to tell them?

"How did leg day go?" is a question, and until 27 December nobody could answer it, the story simply went on. Now you can. Your answer gets a live line of its own, and on the flight after that they know how it went. It takes the place of the first question of that flight, because two in two minutes are enough.

Whether you went becomes a box in your logbook, with a tick or a cross. Four models read that in your answer, and vote. When they do not agree the box has a question mark. You can tick every box yourself, and that counts more than anything they have understood, so nobody has to guess.

## And then they ask when you go again

It used to be the same recorded question on every flight. Now it follows from what you have just said.

It is written while they still talk about your answer, so nobody waits for it. When it is late, not good enough, or when anything you said sounded like a worry, they ask the way it was recorded.

What goes to our server for all this is what you told them last time and what they had asked you, a few small numbers, who you were sitting next to, and whether you come from a workout now. The logbook itself stays in your browser.

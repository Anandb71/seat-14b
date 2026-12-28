# Do they know that a night has passed?

If you told somebody that your interview is tomorrow, the kind thing to say on the next evening is not "your interview is tomorrow". So your browser tells the server how many hours and nights ago you said it, the hour, and the day of the week. The server knows the date that goes with it.

Language models read well and count days badly. In the first three rounds of this test some passengers asked on Saturday how the match on Sunday had been, or half an hour later how tomorrow went. So now four of them only read: what was ahead of you, and which day did you name? They vote. Whether that day is over is counted in code (standing() in [reply.js](../lib/reply.js)), the writers are told the result, and Prism reads every line once more with the calendar in hand. A line that names another day than that is thrown out in code. Until the afternoon of 27 December it was not, and while a film was being made Murugan asked on a Sunday evening how the jog on Saturday had gone. Saturday was when he had been told about it.

## Do they find the right day?

52 sentences in eleven languages, said on a Wednesday evening (PLANNED in [visitors.js](../scripts/visitors.js)), on 2026-12-28. In Hindi, Punjabi, Gujarati and Bengali yesterday and tomorrow are the same word, and only the verb tells them apart. **51 of 52** were right. The rest:

* "two days from now" is day after tomorrow, they made it Friday

The options they choose from must not begin alike. As long as "in two days" was one of them, a wedding in March became a wedding in two days, because a model that wants to write "in March" cannot get out of the word "in" again.

## What do they say then?

These are 20 sentences, said on a Friday at ten in the evening on the first flight, and what the passenger made of them on the second. 60 of 60 times there was a live line. Nothing is left out. The sentences and the English under them were written by a language model.

| | You said | Half an hour later | The next night, Saturday | Four nights later, Tuesday |
|---|---|---|---|---|
| Naina | My marathon is on Sunday and I have not trained enough | Told Mummy about your Sunday marathon. She's praying. | Your marathon! Sunday, na? I told Mummy. | So Sunday happened. How did the marathon go? |
| Murugan | நாளைக்கு லெக் டே, காலையிலேயே ஜிம்முக்கு போகணும்<br>*Tomorrow is leg day, I have to be at the gym early* | லெக் டேன்னு மீனுகிட்ட சொன்னேன். நல்லா இருக்கட்டும்.<br>*Leg day, I told Meenu. All the best.* | அந்த லெக் டே எல்லாம் எப்படி போச்சு?<br>*How did your leg day go?* | சனிக்கிழமை லெக் டே எப்படி போச்சு?<br>*How did leg day go, that Saturday morning gym trip?* |
| Iqbal chacha | कल मेरी बेटी का स्कूल में डांस है<br>*My daughter dances at her school tomorrow* | बेटी का डांस है न कल?<br>*Your daughter's dance is tomorrow, right?* | बेटी का स्कूल वाला डांस कैसा रहा?<br>*How did your daughter's dance go?* | बिटिया का स्कूल डांस कैसा रहा?<br>*How did your daughter's school dance go?* |
| Leela teacher | നാളെ ഞാൻ ആദ്യമായി ബൈക്ക് ഓടിക്കും<br>*Tomorrow I will ride a motorbike for the first time* | ബൈക്ക് ആദ്യമായി ഓടിക്കുമെന്ന് പറഞ്ഞല്ലേ, വീട്ടിൽ എല്ലാവരോടും പറഞ്ഞു, കാത്തിരിക്കുന്നു.<br>*You said you will ride a bike for the first time. I told everyone at home, we are all waiting.* | ബൈക്ക് ആദ്യമായി ഓടിച്ചത് എങ്ങനെയുണ്ടായി?<br>*How did the bike go, the first time?* | ആ ആദ്യത്തെ ബൈക്ക് ഓട്ടം എങ്ങനെ പോയി?<br>*How did that first bike ride go?* |
| Naina | I ate three plates of biryani | Three plates biryani, and I got the job. | I told Mummy you ate three plates biryani. | Three plates biryani! Mummy made extra theplas for you. |
| Iqbal chacha | meri nani ne mujhe patang banana sikhaya tha<br>*My grandmother taught me how to make kites* | नानी ने पतंग सिखाई? मेरी ने सब्र सिखाया।<br>*Your grandmother taught you kites? Mine taught me patience.* | आपकी नानी ने सिखाया, जैसे मेरे उस्ताद ने।<br>*Your grandmother taught you, just like my master.* | नानी ने पतंग बनाना सिखाया? कितनी प्यारी बात है।<br>*Your nani taught you kites? What a lovely thing.* |
| Murugan | My landlord comes tomorrow to look at the leaking tap | அந்த குழாய் ஒழுகுறது சரியாகிடும்னு நம்புறேன்.<br>*Hope the tap leak gets fixed.* | சனிக்கிழமை குழாய் வேலை எப்படி போச்சு?<br>*How did the tap repair go on Saturday?* | அந்த தண்ணி கசியற குழாய் எப்படி போச்சு?<br>*How did that leaking water pipe go?* |
| Leela teacher | I am showing you a photo. In it: the display of a treadmill, it says 5.2 kilometres | അഞ്ച് പോയിന്റ് രണ്ട് കിലോമീറ്റർ, ഓർമ്മയുണ്ട്. നന്നായി നടക്കുന്നു.<br>*Five point two kilometres, I remember. You walk well.* | അഞ്ച് പോയിന്റ് രണ്ട് കിലോമീറ്റർ, വീട്ടിൽ പറഞ്ഞു.<br>*Five point two kilometres, I told them at home.* | ആ ട്രെഡ്മിൽ കണക്ക് മോനോട് പറഞ്ഞു.<br>*That treadmill number, I told my son about it.* |
| Leela teacher, in Kannada | ನಾಳೆ ನನ್ನ ಮೊದಲ ಕೆಲಸದ ದಿನ<br>*Tomorrow is my first day at work* | ಮೊದಲ ಕೆಲಸದ ದಿನ ಅಂತ ಹೇಳಿದ್ರಲ್ಲ, ಮನೆಯಲ್ಲಿ ಹೇಳಿದೆ.<br>*You said first day of work. I told them at home.* | ಮೊದಲ ಕೆಲಸದ ದಿನ ಹೇಗೆ ಕಳೆಯಿತು?<br>*So, how did the first day at work go?* | ಹೌದಾ, ಕೆಲಸದ ಮೊದಲ ದಿನ ಹೇಗಾಯ್ತು?<br>*So, how was your first day at work?* |
| Murugan, in Marathi | उद्या माझा वाढदिवस आहे<br>*Tomorrow is my birthday* | वाढदिवस अजून येतोय ना. मीनूला सांगितलं, केक हवंय तिला.<br>*Your birthday is still to come. I told Meenu, she wants cake.* | तर मग, वाढदिवस कसा गेला?<br>*So, how was the birthday?* | मग वाढदिवस कसा गेला तुमचा?<br>*How did the birthday go, then?* |
| Iqbal chacha, in Gujarati | આજે મેં પહેલી વાર પચાસ પુશઅપ કર્યા<br>*Today I did fifty push ups for the first time* | મેં દીકરાને કહ્યું, પચાસ તો ઘણા થયા.<br>*I told my son, fifty is a lot.* | પચાસ પુશઅપ! પતંગને મજબૂત દોરી જોઈએ.<br>*Fifty pushups! Like a kite needing a strong string.* | પચાસ પુશઅપ, હવે પતંગ ઊડે.<br>*Fifty pushups, and now the patang flies.* |
| Naina, in Punjabi | ਕੱਲ੍ਹ ਮੈਂ ਚੰਡੀਗੜ੍ਹ ਜਾ ਰਹੀ ਹਾਂ<br>*Tomorrow I am going to Chandigarh* | ਮੈਂ ਮੰਮੀ ਨੂੰ ਦੱਸਿਆ ਤੁਸੀਂ ਚੰਡੀਗੜ੍ਹ ਜਾ ਰਹੇ ਹੋ।<br>*I told Mummy you are going to Chandigarh.* | ਚੰਡੀਗੜ੍ਹ ਦਾ ਸਫ਼ਰ ਕਿਵੇਂ ਰਿਹਾ?<br>*How did the Chandigarh trip go?* | ਹੁਣ ਦੱਸੋ, ਚੰਡੀਗੜ੍ਹ ਕਿਵੇਂ ਰਿਹਾ?<br>*So, how was Chandigarh?* |
| Iqbal chacha | We have a match on Sunday and I am the goalkeeper | इतवार का मैच, गोलकीपर... मेरी दुआएं आपके साथ हैं।<br>*Sunday's match, goalkeeper... my prayers are with you.* | बेटे को बताया, हमारा गोलकीपर रविवार को खड़ा है।<br>*I told my son, our goalkeeper stands on Sunday.* | तो, गोलकीपर वाला मैच कैसा रहा?<br>*So, how was the goalkeeping match?* |
| Leela teacher | എന്റെ അനിയത്തി തിങ്കളാഴ്ച വരും<br>*My younger sister comes on Monday* | അനിയത്തി തിങ്കളാഴ്ച വരുമെന്ന് വീട്ടിൽ പറഞ്ഞു.<br>*Your sister coming Monday, I told them at home.* | അനിയത്തി തിങ്കളാഴ്ച വരുന്നല്ലേ, വീട്ടിൽ പറഞ്ഞു.<br>*Your sister is coming Monday, right? I told them at home.* | അനിയത്തി ഇന്നലെ വന്നിരുന്നല്ലേ, എങ്ങനെ പോയി?<br>*Your younger sister came Monday, no? How was it?* |
| Murugan | I did a hundred squats today, my legs are gone | கால் போச்சுன்னு சொன்னீங்க. மீனுவுக்கு பஸ் ரொம்ப டயர்டான்னு சொன்னேன்.<br>*You said your legs are gone. I told Meenu the bus is very tired today.* | அப்போ நல்லா உட்காருங்க. சீட் தாங்கும்.<br>*Then sit comfortably. The seat will hold you.* | கால் எல்லாம் போச்சுன்னு சொன்னீங்க. இன்னும் வலிக்குதா?<br>*You said your legs are gone. Still hurting?* |
| Naina | My flatmate moves out on Thursday | Thursday, na? Told Mummy about your flatmate. | So Thursday you get the whole flat! | Your flatmate moves out Thursday! Full peace coming. |
| Murugan | *When is your next workout?*<br>tomorrow at six | நாளைக்கு ஆறுன்னு சொன்னீங்க. வீட்ல நேரம் காக்க சொன்னேன்.<br>*You said tomorrow at six. I told them at home to keep the time free.* | அந்த ஆறு மணி workout எப்படி போச்சு?<br>*That six o'clock workout, how did it go?* | சனிக்கிழமை வொர்க்அவுட் எப்படி போச்சு?<br>*That workout on Saturday, how did it go?* |
| Leela teacher | *When is your next workout?*<br>When the sofa lets me go. Maybe on Monday. | തിങ്കളാഴ്ച, സോഫ വിട്ടയച്ചാൽ അല്ലേ?<br>*Monday, when the sofa lets you go, right?* | തിങ്കളാഴ്ച, ആ സോഫ വിടുമ്പോൾ അല്ലേ?<br>*Monday, when the sofa lets you go, right?* | സോഫ വിട്ടോ? തിങ്കളാഴ്ചത്തെ വർക്കൗട്ട് എങ്ങനെ പോയി?<br>*Did the sofa let you go? How did Monday's workout go?* |
| Iqbal chacha | *When is your next workout?*<br>कल सुबह दोस्तों के साथ क्रिकेट<br>*Tomorrow morning, cricket with my friends* | दोस्तों के साथ क्रिकेट, हवा सही रहेगी।<br>*Cricket with friends, the wind is right.* | दोस्तों के साथ क्रिकेट कैसा रहा?<br>*How did the cricket with your friends go?* | दोस्तों के साथ क्रिकेट कैसा रहा?<br>*How did the cricket with friends go?* |
| Naina | *When is your next workout?*<br>in the new year. promise. | New year, you promised. Mummy is counting also. | In the new year, promise. I told Mummy. | New year, promise. I told Mummy also. |

## When is your next workout?

Since 27 December this is the second question of every flight, unless a workout is still ahead of you. On your very first one it is the only question since the evening of 28 December, and it comes after half a minute, because most people who left did so after their first answer. What you say is in the book at once, also when you get up in the middle. And whoever says "every Tuesday and Friday at six" never has to say it again: when an answer has a word for every in it, or two days, the same four read it once more and vote on the days. When most of them read that there will be no workout at all, nobody asks again. The card then offers ten easy minutes at home, and one tap opens a plan with just that. The [README](../README.md#why-somebody-who-asks) says why. "Tomorrow at six" is over on the next evening, and then they ask how it went. If you come straight from a workout, today's one is over as well, whatever the clock says. And if you come without one, they ask how it went and then when the next one is. So you can say that the sofa won, and the plan goes on.

An excuse is an answer too, and until that evening they laughed with it and let you go. A language model that was asked to try the app like a stranger wrote: "He sides with the sofa." Three times out of three he had. Now an answer without a day in it gets one small turn and one more question that has a day in it: "The sofa will not run away. Tomorrow or Thursday?" A plain yes counts. Nobody asks a third time, and a second no is a no. Nobody at all is asked who is ill, hurt, pregnant or in grief: that is read by a judge of its own, at the same time as the four who look for the day, and when it cannot be reached there is no second question.

The first evening with this question found a gap. Somebody who says "In the new year. Promise." on 27 December was asked on the 28th: "New year's come. Promise kept?" The writers knew the day of the week and not the date. Now they know it, and until the first of January nobody asks about it.

Two more gaps showed up the same evening. The judge that throws out lines which make no sense had never seen the question, and "How was the six o'clock workout?" makes little sense to somebody who has only read "tomorrow at six". So the best lines were lost, and in 2 of 12 evenings nothing was left and the passenger fell back to a recorded line. Now the judge knows what was asked, and a line may also stay because it clearly asks how that very thing went. And "in two days" was "some time later" to half of the readers, in every language we tried. One example taught them.

## What goes into your calendar?

Say "Friday evening at seven", and the card after the flight has it ready: Friday 1 Jan, 7:00 pm. The four that read what is ahead of you read this as well, and only what most of them say counts. "At six" can be both, so the card takes the morning and has the evening next to it. Without an hour it is a whole day, and the card has a few hours to tap. Without a day, "on the first of January" for example, it has the next five days to tap. You see it before anything is saved.

40 answers in eleven languages, given on a Sunday at seven in the evening (BOOKED in [visitors.js](../scripts/visitors.js)), on 2026-12-28. **40 of 40** were read the way they were meant.

The first two tries were 39 and 38 of 40. "In three days" was lost, and "two days from now" was a tie, because half of the readers wrote Tuesday and half wrote the day after tomorrow. On a Sunday that is one day, so now it is one vote. The sentences were known by then, so Qwen, which is none of the four, wrote 52 new ones for days and hours that a script had picked. 33 came back as they were picked. In the other 19 the sentence itself names another day or hour, or none, or uses a word that does not exist. We found no clear one that was read wrongly, but a language model checked that and not a person who speaks all eleven.

They ask this aloud on every flight. When you have not answered, the card asks once more, in the passenger's own words, with five days and then five hours to tap. Both stay quiet when a workout is still ahead of you, and the card also when you have said that there will be none, or when the evening was a hard one. What you tap is a date and nothing else, so everything you said that evening stays in the logbook next to it.

They come back to a workout once it is over, also when you have flown and talked in between. This part your own browser counts, because it has the date: how many days later it was going to be, morning or evening, and whether it is behind you. That is an hour after it began, or seven in the evening when you named no hour. The language models only write: "How did this evening's six o'clock workout with your daughter go?" And half an hour before one begins nobody asks how it went: "Your workout is this evening, na? All the best!"

The card does not only promise that. Tap *Hear him ask*, and the line for that evening is written and spoken now, three to five seconds later, the same way and by the same models as on the evening itself. For six o'clock on Tuesday it is a line for Tuesday at nine. Nobody remembers this rehearsal, so when the evening comes they ask anew.

Two language models that had not written this code went looking for its mistakes on the evening before it went online. They found that a tap wiped out your first answer, that a flight in between made everybody forget the workout, and that somebody asked at half past seven how it had gone at eight. All of that is repaired. A third one tried 140 orders of flights, taps and days, and found evenings on which the promise on the card came to nothing. So now every flight writes down which workout was asked about, and one that nobody has asked about is waiting, whoever sits there.

## And when somebody else sits next to you?

Until the evening of 27 December only the one you had told knew about your workout. When somebody else took the seat, the question he had promised on the card went to sleep with him. But they all wait at the same gate. Now the card says "Murugan tells him about your workout. He will ask how it went", and whoever sits there on the evening after it brings it up right after hello. You can answer, and then you are asked when you go again, like everybody else.

A few words about the workout are all that is passed on. If you had told him why you need it, or that your mother is in hospital, that stays between the two of you. And whoever has it from somebody else has to say from whom. A line without that name is not used, because a stranger who knows about your leg day would be strange indeed.

12 workouts, on 2026-12-28 (GOSSIP in [visitors.js](../scripts/visitors.js)). 12 of 12 times there was a live line:

| You had told | They had heard | Now there sits | And says |
|---|---|---|---|
| Murugan | நாளைக்கு காலைல ஆறு மணிக்கு லெக் டே | Iqbal chacha | मुरुगन ने आपके पैरों की कसरत बताई। कैसी रही?<br>*Murugan told me about your leg day workout. How did it go?* |
| Murugan | badminton with my office gang on Sunday evening | Leela teacher | മുരുകൻ പറഞ്ഞു, ഓഫീസ് കൂട്ടുകാരുമായി ബാഡ്മിന്റൺ കളിക്കാൻ ഉണ്ടായിരുന്നെന്ന്. എങ്ങനെ പോയി?<br>*Murugan told me about your badminton with your office gang. How did it go?* |
| Iqbal chacha | कल सुबह दौड़ने जाऊँगा, डॉक्टर ने कहा है | Naina | Iqbal chacha mentioned your run. How was it? |
| Naina | swimming tomorrow at six, my ex goes there too | Murugan, in English | Naina mentioned your swimming workout. How did it go? |
| Leela teacher | നാളെ വൈകുന്നേരം യോഗ | Murugan | லீலா டீச்சர் சொன்னாங்க, உங்க யோகா கிளாஸ் எப்படி போச்சு?<br>*Leela teacher told me about your yoga session. How did it go?* |
| Naina | কাল সন্ধ্যায় জিম, পা দুটোর দিন | Iqbal chacha, in Bengali | নয়না আপনার জিম সেশনের কথা বলেছিলেন। কেমন হলো?<br>*Naina told me about your gym session. How did it go?* |
| Iqbal chacha | उद्या सकाळी सात वाजता सायकल | Leela teacher, in Marathi | इक्बाल चाचांनी सांगितलं तुमच्या सायकलच्या वर्कआउटबद्दल. कसं झालं?<br>*Iqbal chacha told me about your cycling workout. How did it go?* |
| Leela teacher | రేపు ఉదయం పరుగు, మా అన్నయ్యతో | Naina, in Telugu | లీలా టీచర్ చెప్పారు, మీ అన్నయ్యతో రన్ గురించి. ఎలా జరిగింది?<br>*Leela teacher told me about your run with your brother. How did it go?* |
| Murugan | ನಾಳೆ ಸಂಜೆ ಈಜು | Naina, in Kannada | ಮುರುಗನ್ ನಿಮ್ಮ ಈಜು ವರ್ಕೌಟ್ ಹೇಳಿದ್ರು. ಹೇಗೆ ಆಯ್ತು?<br>*Murugan told me about your swimming workout. How did it go?* |
| Iqbal chacha | કાલે સવારે જિમ, છાતીનો દિવસ | Murugan, in Gujarati | ઇકબાલ ચાચાએ તમારા છાતીના વર્કઆઉટ વિશે કહ્યું. કેવું રહ્યું?<br>*Iqbal chacha told me about your chest workout. How did it go?* |
| Naina | ਕੱਲ੍ਹ ਸ਼ਾਮ ਨੂੰ ਕ੍ਰਿਕਟ | Leela teacher, in Punjabi | ਨੈਨਾ ਨੇ ਕ੍ਰਿਕਟ ਬਾਰੇ ਦੱਸਿਆ ਸੀ, ਕਿਵੇਂ ਰਿਹਾ?<br>*Naina told me about your cricket. How did it go?* |
| Leela teacher | କାଲି ସକାଳେ ଦୌଡ଼ | Iqbal chacha, in Odia | ଲୀଳା ଟିଚର୍ ଆପଣଙ୍କ ଦୌଡ଼ ବିଷୟରେ କହିଥିଲେ। କେମିତି ହେଲା?<br>*Leela teacher told me about your run. How did it go?* |

The first try of this, on 27 December, was 7 of 10: "chacha" is part of Iqbal's name, and the check that keeps them from calling you uncle threw those lines away. When no line is good enough, or it comes too late, it is simply their usual flight, and at the end of it they still want to know when you go next.

## And if you told them two things?

On every flight but the first they ask twice, and after a workout both questions are about that: what you did today, and when the next one is. Until the morning of 27 December only the last answer was kept. So somebody who said "leg day, and on Sunday I run my first 10k" and after that that their mother is waiting for them was asked about their mother, and the race was gone. Now both are read, and they come back to the one that was still ahead of you. When neither was, they ask about the training, and without a workout about the last thing you said. Five pairs of answers, each on two different evenings, on the morning of 27 December: ten of ten times it was the right one.

## And if you want to tell them?

"How did leg day go?" is a question, and until 27 December nobody could answer it, the story simply went on. Now you can. Your answer gets a live line of its own, and on the flight after that they know how it went. It takes the place of the first question of that flight, because two in two minutes are enough.

Whether you went becomes a box in your logbook, with a tick or a cross. Four models read that in your answer, and vote. When they do not agree the box has a question mark. You can tick every box yourself, and that counts more than anything they have understood, so nobody has to guess.

30 answers in eleven languages, given on a Sunday at nine in the evening (REPORTED in [visitors.js](../scripts/visitors.js)), on 2026-12-28. **30 of 30** were read the way they were meant, the next day and hour included.

## And then they ask when you go again

It used to be the same recorded question on every flight. Now it follows from what you have just said.

8 of 8 on 2026-12-28 (GREW in the same file):

| | They had asked | You | And then |
|---|---|---|---|
| Murugan | What did you do today? Run, or lift weights? | leg day. the stairs won | படிக்கட்டு ஜெயிச்சிடுச்சா! அடுத்த லெக் டே எப்போ?<br>*The stairs won! So when is the next leg day?* |
| Iqbal chacha | What did you do today? A run, or exercises? | aaj sirf bees minute, barish thi | बीस मिनट बारिश में! तो अगला वर्कआउट किस दिन है?<br>*Twenty minutes in the rain! So which day is your next workout?* |
| Leela teacher | What was it today? Running, or the gym? | ഇന്ന് നീന്തി, വെള്ളം തണുപ്പായിരുന്നു | തണുപ്പിൽ നീന്തിയതോ! അടുത്ത വ്യായാമം ഏത് ദിവസമാണ്?<br>*Swimming in that cold! And which day is your next workout?* |
| Naina | Tell me honestly. Does this feeling ever stop? | My dog waits for me, he hates the lift | Stairs dog, strict trainer! So when is your next workout? |
| Murugan, in Telugu | What did you do today? Run, or lift weights? | జిమ్‌లో లైట్లు పోయాయి, చీకట్లో పరిగెత్తాను | చీకట్లో పరిగెత్తారా! మరి మీ తర్వాతి వర్కౌట్ ఏ రోజు?<br>*Running in the dark! And which day is your next workout?* |
| Iqbal chacha, in Bengali | What good thing happened to you today? | আজ মা প্রথমবার আমার রান্না খেয়ে হাসলেন | মায়ের হাসি! তা আপনার পরের ব্যায়াম কবে হবে?<br>*A mother's smile! And when is your next workout?* |
| Leela teacher, in Marathi | What was it today? Running, or the gym? | सायकल पंक्चर झाली, चालत आलो | चालणं पण व्यायामच झाला तर! मग पुढचा व्यायाम कधी आहे?<br>*Walking is also a workout! So, when is the next one?* |
| Naina, in Kannada | So what was it today? Cardio, or weights? | ಯೋಗ ಮಾಡಿದೆ, ಮಧ್ಯದಲ್ಲಿ ನಿದ್ದೆ ಬಂತು | ಯೋಗದ ಜೊತೆ ನಿದ್ದೆ ಕೂಡಾ! ಮತ್ತೆ ಯಾವಾಗ ವರ್ಕೌಟ್ ಮಾಡ್ತೀರಾ ನೀವು?<br>*Yoga and a nap! So when is your next workout?* |

It is written while they still talk about your answer, so nobody waits for it. When it is late, not good enough, or when anything you said sounded like a worry, they ask the way it was recorded.

What goes to our server for all this is what you told them last time and what they had asked you, a few small numbers, who you were sitting next to, and whether you come from a workout now. The logbook itself stays in your browser.

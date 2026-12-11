MY KNOWLEDGE - school learning website (no install needed)

OPEN: double-click index.html

PAGES
- index.html   Home
- learn.html   Learn: level > subject > topic. lesson.html teaches each topic (explanation, key points, worked example, practice questions, summary)
- quiz.html    Solo quiz (limits: Kindergarten 10, Elementary 50, Middle 60, High 100, Advanced 100)
- arena.html   Group arena (rename groups to Row, House, Class... 2 to 20 groups)
- exam.html    Exam practice: WAEC, WAEC GCE, NECO, NECO GCE, NABTEB, JAMB, BECE, Common Entrance, and more
- facts.html / quotes.html   Fun facts and educational quotes
- admin.html   Add questions, past questions (by exam, year, subject), lessons, facts, quotes

FILES
- js/curriculum.js  Lessons (edit or add topics here)
- js/exams.js       Exam information, study checklists and practice questions
- js/bank.js        Question limits (LEVEL_MAX) and automatic question generators
- js/data.js        Built-in facts and questions
- js/content.js     Content published for everyone (made by Admin > Backup & Publish)
- js/quotes.js      Educational quotes

PUBLISHING ADMIN CONTENT TO EVERYONE
1. Admin > Backup & Publish > Download content.js
2. Replace js/content.js with the downloaded file and upload the site again.

ABOUT PAST QUESTIONS
Built-in exam questions are original practice questions, not official papers.
Add real past questions in Admin only if you have the right to use them.

ONLINE FOR HOME USERS
This is a static website. Upload the folder to a host such as Netlify, GitHub Pages or Cloudflare Pages
and students can open it on any phone or computer. Protect or remove admin.html on the public site.

ADMIN LOGIN
admin.html asks for a passcode. Default passcode: MyKnowledge#2026  (change it in Admin > Security).
The passcode only stops casual visitors. For real protection do NOT upload admin.html, js/admin.js,
js/lock.js or js/admin-config.js. Use the PUBLIC_UPLOAD zip, which already leaves them out.

DEPARTMENTS AND SUBJECTS
High School and Advanced: choose Science, Arts or Commercial. 12 subjects in all:
Mathematics, English, Biology, Chemistry, Physics, Literature in English, Government, History, Civic Education, Economics, Commerce, Accounting.
Elementary and Middle: Mathematics, English, Science.

EXAM PRACTICE
Senior exams (WAEC, WAEC GCE, NECO, NECO GCE, NABTEB, JAMB, JUPEB/IJMB) list all 12 subjects by department.
BECE (JSS 3) uses Mathematics, English and Basic Science. Common Entrance uses the primary level.

NAVIGATION
The navbar has Home, Learn, Solo Quiz, Group Arena and Knowledge War. There is no Admin button in the navbar any more: open admin.html directly (or use the small Admin link in the footer). Exam Practice, Fun Facts and Quotes are on the home page (the "Jump straight in"
row and the cards), on the Learn page and in the footer. Every page except Home has a "Back" button that goes to the page the student came from.

KNOWLEDGE WAR (war.html)
Players sign in with a username (login.html). The war page has two sides:
1. QUICK WAR - a 30-question general-knowledge duel. Both players always get the same questions at the same time.
   - Play: pairs you with another player who wants to play right now. If nobody joins, you can switch to Kbot.
   - Practice vs Kbot: play the bot straight away.
   - Friends: players you invited or added after a match are saved in your friends list (on this device, per profile). Tap a name and
     press Invite. The friend gets a pop-up invitation on whatever page of the site they are on, and can Accept or Decline.
     For someone who is not a friend yet, type their username in the invite box (they must have opened Knowledge War once).
   - When you answer wrong (or run out of time) the game shows the correct answer straight away.
   - Leaving a match (the Forfeit button, closing the page, or losing connection) shows a pop-up notice to the other player, who wins.
   - At the end the winner and loser play out a short animated fight (with sound; the speaker button switches sound off, Replay plays it again).
2. CUSTOM ROOM - the host chooses where the questions come from and how many players (2 to 30; the host can also add Kbot players):
   - Pick a topic: Football, Nigeria, Technology, General Knowledge, a School subject (level and subject from the site's own question bank),
     or type ANY topic and the AI writes the questions (needs the AI server below).
   - Write my own: the host types each question and up to 4 answer options, taps the circle beside the correct answer, and can add or remove
     questions. The options are shuffled once, so every player sees the same order.
   - Both together: with "Pick a topic" the host can ALSO add their own questions underneath; they are mixed with the topic questions.
   While the war is running the host can tap "Add a question" to add more; every player receives it at the end of the list.
   A room holds up to 50 questions. For AI-written questions the host chooses the difficulty (Medium, Hard or Expert). The AI is told to make
   the wrong options convincing and related to the right answer. The built-in General Knowledge topic is a set of hard questions written the same way.
   Invite from the room: your friends are listed first (with an online dot), then other online players, or share the room code or link.
   Everyone gets the same questions. After every question the game shows the correct answer and then a SCOREBOARD of all players (points won,
   total, and rank up or down) before the next question. Leaving shows a notice to the others. Add more built-in topics in js/war-topics.js.
3. SOLO QUIZ (quiz.html, lessons): when several people are playing at the same time, each person is given different questions
   (running quizzes publish the questions they are using and new quizzes pick from the rest first). This works across different phones
   once online play is switched on; before that it works across tabs on one device.
Invitation pop-ups and the "who is online" list also need online play to reach other phones.

- Right now it runs in same-device mode: Kbot works, but players on different phones cannot see each other yet.
- To switch on worldwide play and the online-players list (needs one free setup, about 10 minutes):
  1. Go to console.firebase.google.com, create a project, and add a Realtime Database (start in test mode).
  2. In the database Rules tab, paste:   { "rules": { "war": { ".read": true, ".write": true } } }   and publish.
  3. In Project settings > Your apps, add a Web app and copy its config values.
  4. Open js/war-config.js and replace  firebase:null  with the config object (an example is inside the file).
  5. Upload the site again. The war header will show "Online worldwide".
- AI questions for typed topics: see ai-server/README.txt (a small separate server so your API key stays secret). Do NOT upload the ai-server folder.
- These open database rules are fine for a school or hobby project, but a determined person could cheat, so do not use war results for prizes.

PAID PAST PAPERS (exam.html and the Admin AI Past Papers tab)
- Common Entrance (NCEE) stays free. Every other exam has paid past papers, one plan per department (Science, Art, Commercial = N7,000 each,
  all core subjects, all exams); BECE has its own JSS plan. The built-in "syllabus practice" questions stay free for everyone.
- Past papers start from 2020. The question count is not capped: it is the number of questions in that paper, and papers play in printed order.
- You add papers in Admin > "AI Past Papers (paid)": choose the exam, subject and year, upload the PDF, the AI lines up the questions, you check
  them and publish. Papers are stored on your server, not in the website files, so they cannot be read without paying.
- This needs the server in the ai-server folder (see ai-server/README.txt, part B) and js/pay-config.js filled in. Until then the paid years show
  "not uploaded yet" and nobody can pay.
- Papers added in the older Admin "Past Questions" tab are saved into content.js, are free and public, and are ignored for the paid exams.

LOADING SCREEN AND STUDENT SIGN-IN
- A loading screen with the logo appears once each time the site is opened (assets/logo.svg is the logo and the browser icon).
- login.html: students make a profile (name, level, picture, optional PIN) on the device they use. Each profile keeps its own
  points, streak, learned lessons, saved facts and seen questions. Signing in is optional (guest mode works).
- Profiles are saved on that device only. They are NOT online accounts and do not follow a student to another phone or computer.
  Real accounts need a server (for example Firebase or Supabase).

MOTIVATION
Points (XP), levels, daily streaks, badges, cheers and confetti. See progress.html. Saved on each student's own device.

PAST QUESTIONS FROM A PDF
Admin > Past Questions > Import from a PDF reads the PDF in your browser (needs internet to load the PDF reader),
finds numbered questions with A-E options and the answer key, and lets you check them before saving.
It cannot read scanned photos. Only import papers you have permission to use.

CORE SUBJECTS
Elementary and Middle: Mathematics, English, Science.  High School and Advanced: Mathematics, English, Biology, Chemistry, Physics.
Question limits per level are in js/bank.js (LEVEL_MAX). Each subject has more questions than its limit, and every quiz is a fresh
random set that avoids questions the student has already seen on that device.

KNOWLEDGE SERVER (one small Cloudflare Worker)
==============================================
DO NOT upload this folder to your website. It runs separately, so your secret keys never appear in the site files.
The one file ai-worker.js does three jobs:
  A. writes AI quiz questions for Knowledge War Custom Rooms (optional)
  B. sells and protects the PAID PAST PAPERS in Exam Practice (Paystack payments)
  C. reads past-paper PDFs with AI for the Admin page, so you can publish them

WHAT YOU NEED
- A free Cloudflare account (dash.cloudflare.com)
- An Anthropic API key (console.anthropic.com). Paid, billed by use. Set a monthly spending limit there.
- A Paystack account (paystack.com) to receive naira payments. Start in TEST mode, then switch to LIVE.

SET UP (about 20 minutes)
1. Cloudflare > Workers & Pages > Create > Create Worker. Name it, for example, knowledge. Deploy, then Edit code, delete the sample,
   paste everything from ai-worker.js, and Deploy.
2. Storage for papers and purchases: Cloudflare > Storage & Databases > KV > Create a namespace (name it kn-data).
   Then open your Worker > Settings > Bindings > Add > KV namespace. Variable name MUST be:  KN   and pick kn-data.
3. Worker > Settings > Variables and Secrets. Add:
     ANTHROPIC_API_KEY  (Secret) = your Anthropic key
     ADMIN_TOKEN        (Secret) = a long random password only you know (20+ letters and numbers). You type it into the Admin page.
     PAYSTACK_SECRET    (Secret) = Paystack > Settings > API Keys & Webhooks > Secret key (sk_test_... first, later sk_live_...)
     ALLOWED_ORIGIN     (Text)   = your website address, for example https://myknowledge.netlify.app
     PRICE_NGN          (Text, optional) = 7000 is the default price per department
     MODEL              (Text, optional) = claude-haiku-5-5 for quiz questions (default)
     EXTRACT_MODEL      (Text, optional) = claude-sonnet-5-5 for reading PDFs (default, more accurate)
4. Paystack > Settings > API Keys & Webhooks: set the Webhook URL to   https://YOUR-WORKER-ADDRESS/pay/webhook
   (this makes sure a student who pays but closes the page still gets access when they restore their purchase).
5. Website files. Open js/pay-config.js and fill in:
     const PAY_CONFIG={server:"https://YOUR-WORKER-ADDRESS",paystackKey:"pk_test_xxxxx"};      (the PUBLIC key only)
   For AI quiz questions also set, in js/war-config.js:   aiEndpoint:"https://YOUR-WORKER-ADDRESS"
6. Upload the website again. Test with Paystack TEST keys (Paystack shows test cards) before you switch to the live keys.

HOW YOU ADD PAST PAPERS (Admin page > AI Past Papers)
1. Open admin.html, unlock it, click "AI Past Papers (paid)", paste your ADMIN_TOKEN, press Connect.
2. Choose the exam, the subject and the year (years start from 2020), choose the PDF, press "Read the PDF with AI". Wait 1 to 4 minutes.
3. Check every question. The AI marks problems for you:
     - "Pick the correct answer": the PDF had no answer and the AI could not decide.
     - "Needs a diagram or figure" / "needs a passage": the question cannot stand alone. Delete it or fix the wording, then press "Keep anyway".
     - "Answer chosen by the AI": the PDF had no answer key, so the AI solved it. The AI can be wrong. Check these before publishing.
4. Press "Publish this paper". It appears in the year list for that subject. Students must pay to open it.
5. Saved papers can be edited or deleted in the same tab. The Sales box shows how many people paid.
Only multiple-choice questions are read. Essay and theory sections are skipped.

HOW STUDENTS PAY
- Pick a past paper year, tap Unlock, enter an email, pay with Paystack (card, bank transfer, USSD). The site confirms the payment with the
  server (the browser is never trusted) and unlocks the department: all its core subjects, every year from 2020, every exam.
- Plans: Science, Art, Commercial = N7,000 each for all senior exams (WAEC, NECO, NABTEB, JAMB, GCE, Post-UTME, JUPEB).
  BECE has its own plan (JSS) at the same price. Common Entrance (NCEE) stays free.
- Someone who pays on one phone and opens the site on another taps "Restore my purchase" and enters the email and payment reference
  from the Paystack receipt.
- To change subjects, departments or the BECE rule, edit PLANS at the top of the paid section in ai-worker.js (and the same list in
  js/paywall.js, used until the server answers), then deploy again. To change the price, change PRICE_NGN.

IMPORTANT LIMITS AND SAFETY
- Paid questions never sit in the website files. They live in the Worker's KV storage and are only sent to a browser holding a valid access key.
- Access keys can be copied: a student could share their key with a friend. If that becomes a problem, ask for a device limit.
- Anyone who finds your Worker address can call it. Keep ALLOWED_ORIGIN set, add a Cloudflare rate-limiting rule (Security > WAF > Rate limiting),
  and keep a spending limit on your Anthropic account. Keep ADMIN_TOKEN secret; anyone with it can publish and delete papers.
- Past papers are written by WAEC, NECO, JAMB and others, who hold the copyright. Check that you are allowed to sell them, or ask the exam
  bodies, before you charge for them.
- Paystack charges a fee on each payment, so you receive a little less than N7,000 per sale.
- The AI can misread scans or choose a wrong answer. You are responsible for what you publish, so check each paper.

PART A: AI QUIZ QUESTIONS FOR CUSTOM ROOMS (optional)
- Each room that uses AI makes ONE request (all players share the same questions). A 50-question room can take 30 to 60 seconds.
- Hosts choose Medium, Hard (default) or Expert. The AI is told to make wrong options convincing and related to the right answer.
- When AI is on it is also used for the Football, Nigeria, Technology and General Knowledge buttons. If the AI is down, the built-in questions are used.

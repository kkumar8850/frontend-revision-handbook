// The account pages (dashboard, interviews, profile, English sessions) and the policy pages. account.js fills them in the browser.
const ACC_TABS=[['dashboard','Dashboard'],['interview-history','Interviews'],['profile','Profile'],['pricing','<i>English </i>sessions']];
const PACK=PACKS[0],MAIL='interviewrevision@gmail.com';
Object.assign(PAGES,{
dashboard:{acc:1,h:'Your dashboard',title:'Your Dashboard · Interview Revision',desc:'Your mock interviews, scores, weak topics and English sessions in one place.'},
'interview-history':{acc:1,h:'Your interviews',title:'Your Interviews · Interview Revision',desc:'Every mock interview and English session you have done, with your answers and the feedback.'},
profile:{acc:1,h:'Your profile',title:'Your Profile · Interview Revision',desc:'Your name, the role you prepare for, your interview date and your saved data.'},
pricing:{acc:1,h:'English session pricing',title:`English Mock Interview Pricing: ${PACK.n} Sessions for ₹${PACK.rs}`,desc:`Your first English mock interview with an AI review is free. After that, ${PACK.n} sessions cost ₹${PACK.rs}, paid once. Lessons, DSA problems and technical mock interviews stay free.`},
admin:{acc:1,h:'Users and sales',title:'Users and Sales · Interview Revision',desc:'For the owner of the site.'},
contact:{h:'Contact us',title:'Contact · Interview Revision',desc:'How to reach Interview Revision about a payment, your account or a mistake in a lesson.',html:`
<p>For a payment, a refund or your account, write to <a href="mailto:${MAIL}">${MAIL}</a>. Please write from the email address you sign in with. For a payment, add its payment ID, which starts with “pay_”. You find it on the <a href="../pricing/">English sessions page</a>.</p>
<p>We answer within three working days.</p>
<p>Found a mistake in a lesson, or have an idea? Use the <a href="../feedback/">feedback form</a>.</p>`},
terms:{h:'Terms',title:'Terms and Conditions · Interview Revision',desc:'The rules for using Interview Revision, its AI feedback, and the paid English sessions.',html:`
<p>These terms apply when you use interviewrevision.in. Last updated on 2 January 2027.</p>
<h3>What you get</h3>
<p>Lessons, coding problems, the online compiler and technical mock interviews are free. An English session is one English mock interview with an AI review of your answers. Each person gets one free session, and can buy more.</p>
<h3>Your account</h3>
<p>You sign in with Google. One person may have one account. Please don’t share it, and don’t use a script to send answers.</p>
<h3>Buying sessions</h3>
<p>${PACK.n} English sessions cost ₹${PACK.rs}, in Indian rupees. You pay once, and nothing renews by itself. Payments are handled by Razorpay. We never see or keep your card, bank or UPI details. The sessions are added to your account as soon as the payment is confirmed, which usually takes a few seconds. They don’t expire while the service is running.</p>
<p>A session is used only when your review is ready. If the review fails, the session stays in your account.</p>
<h3>Refunds</h3>
<p>See the <a href="../refunds/">refund policy</a>.</p>
<h3>AI feedback</h3>
<p>Reviews and scores are written by AI and can be wrong. They are for practice. They don’t promise a job, an offer or a result in a real interview.</p>
<h3>Your answers</h3>
<p>What you write and say stays yours. We use it only to give you the feedback and to show it to you again. Please don’t put secrets of your employer or other people’s private details into your answers.</p>
<h3>Fair use</h3>
<p>We may block an account that attacks the service, gets around its limits or sends harmful content. We refund the unused part of a pack when we close an account for another reason.</p>
<h3>Changes and law</h3>
<p>If these terms change, the new date is shown at the top. The sessions you already bought keep the terms you bought them under. Indian law applies.</p>
<p>Questions? <a href="../contact/">Contact us</a>.</p>`},
refunds:{h:'Refunds and cancellation',title:'Refund and Cancellation Policy · Interview Revision',desc:'When you can get your money back for English sessions, how to ask, and how long it takes.',html:`
<p>Last updated on 2 January 2027.</p>
<h3>When you get your money back</h3>
<ul><li><b>You haven’t used the pack.</b> Ask within 7 days of paying, and you get the full amount back.</li><li><b>You paid twice by mistake.</b> The second payment is refunded in full.</li><li><b>You paid and the sessions never arrived.</b> We add them, or refund you in full. You choose.</li><li><b>The service doesn’t work for you.</b> If reviews keep failing and we can’t fix it, we refund the sessions you haven’t used.</li></ul>
<p>After you have used a session from a pack, the pack can’t be returned just because you changed your mind.</p>
<h3>How to ask</h3>
<p>Write to <a href="mailto:${MAIL}">${MAIL}</a> from the email address you sign in with, and add the payment ID. We answer within three working days.</p>
<h3>How long it takes</h3>
<p>After we approve a refund, it goes back to the card, bank account or UPI ID you paid with. This usually takes 5 to 7 working days.</p>
<h3>Cancelling</h3>
<p>There’s nothing to cancel. You pay once, and we never charge you again by ourselves.</p>
<h3>Delivery</h3>
<p>English sessions are a digital service. Nothing is shipped. They appear in your account right after the payment.</p>`}});
const accPageHTML=(x,id)=>{const p=PAGES[id];
  return `<header class="lhead ac-h"><nav class="ac-tabs" aria-label="Your account">${ACC_TABS.map(([k,t])=>`<a href="${x.H(k)}"${k===id?' aria-current="page"':''}>${t}</a>`).join('')}</nav><h1>${id==='pricing'?'Practice your English as often as you need':p.h}</h1>${id==='pricing'?'<p class="lead">Your first session is free. Pay only if you want more of them.</p>':''}</header>
  <div class="sec ac" id="acc" data-acc="${id}">${id==='pricing'?priceHTML(x,''):'<p class="ac-wait">Loading…</p><noscript><p>This page needs JavaScript.</p></noscript>'}</div>`;};
// The price, as it looks before anybody signs in. act is the button or the text that goes with the person's account.
const priceHTML=(x,act)=>`<div class="ac-price"><section class="ac-p"><h2>Free</h2><p class="ac-rs">₹0</p><ul class="ac-ok"><li>1 English session with an AI review</li><li>All lessons, questions and quizzes</li><li>Coding problems and the online compiler</li><li>Technical mock interviews, with AI checks</li></ul><a class="cta ghost" href="${x.H('english-mock-interview')}">Start a session</a></section>
  <section class="ac-p ac-buy"><h2>${PACK.n} English sessions</h2><p class="ac-rs">₹${PACK.rs}<small>once, about ₹${Math.round(PACK.rs/PACK.n)} a session</small></p><ul class="ac-ok"><li>Every wrong sentence, with a better one and the reason</li><li>Scores for grammar, clarity, structure and tone</li><li>A better version of each answer, read aloud</li><li>Every review saved in your account</li></ul><div class="ac-act">${act}</div><p class="ac-small">No subscription. Sessions don’t expire. Paid with UPI, card or net banking through Razorpay.</p></section></div>
  <section class="ac-faq"><h2>Before you pay</h2>${[['When is a session used?','Only when your review is ready. If you stop halfway, or the review fails, you keep the session.'],['Can I get my money back?',`Yes, within 7 days, if you haven’t used the pack. The <a href="${x.H('refunds')}">refund policy</a> has the details.`],['Is the technical mock interview paid too?','No. It stays free, and so do the lessons and the coding problems.'],['Who sees my payment details?',`Only Razorpay. We get the payment’s ID and its amount, never your card or UPI details. See the <a href="${x.H('terms')}">terms</a> and the <a href="${x.H('privacy')}">privacy page</a>.`]].map(([q,a])=>`<details class="iq"><summary><span>${q}</span></summary><p>${a}</p></details>`).join('')}</section>`;

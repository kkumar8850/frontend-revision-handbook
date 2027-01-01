// The questions of the English mock interview. f: for freshers, e: for people with experience. The first and the last one are always asked.
// The server reads them from data/english-interview.json, so only these questions can be reviewed.
const EN_Q=[
{id:'intro',at:'first',f:1,e:1,q:'Tell me about yourself.',h:'What you do now, one result, and why you want this job. 60 to 90 seconds.',l:'en-intro'},
{id:'project',f:1,e:1,q:'Tell me about a project you worked on. What does it do, and what was your part?',h:'Say what it does first. Technologies come last.',l:'en-project'},
{id:'problem',f:1,e:1,q:'Describe a difficult problem you had, and how you solved it.',h:'Problem, how you looked for it, the cause, the fix.',l:'en-project'},
{id:'strength',f:1,e:1,q:'What is one of your strengths? Please give me an example.',h:'One strength and one short story.',l:'en-hr'},
{id:'weakness',f:1,e:1,q:'What is one thing you would like to get better at?',h:'A real one, and what you do about it.',l:'en-hr'},
{id:'learn',f:1,e:1,q:'How do you learn something new, such as a new tool or language?',h:'Use something you learned lately as an example.',l:'en-speaking'},
{id:'why-us',f:1,e:1,q:'Why do you want to work with us?',h:'Choose a company you would really like to join.',l:'en-hr'},
{id:'studies',f:1,q:'Which subject or topic did you enjoy most in your studies, and why?',h:'One topic, one reason, one example.',l:'en-intro'},
{id:'group',f:1,q:'Tell me about a time you worked in a group. What was easy, and what was hard?',h:'Say “we” for the group and “I” for your part.',l:'en-project'},
{id:'five-years',f:1,q:'Where do you see yourself in a few years?',h:'What you want to be good at. A job title isn’t needed.',l:'en-hr'},
{id:'explain',f:1,q:'Explain something technical to me as if I were not an engineer.',h:'Use a comparison from daily life.',l:'en-speaking'},
{id:'leaving',e:1,q:'Why are you looking for a new job?',h:'Say what you want next. Don’t criticise your company.',l:'en-hr'},
{id:'conflict',e:1,q:'Tell me about a time you disagreed with someone at work. What happened?',h:'Be fair to the other person. Say how it ended.',l:'en-phrases'},
{id:'mistake',e:1,q:'Tell me about a mistake you made at work, and what you learned from it.',h:'What happened, what you did, what you changed after that.',l:'en-project'},
{id:'deadline',e:1,q:'What do you do when you have too much work and not enough time?',h:'Use a real situation.',l:'en-hr'},
{id:'decision',e:1,q:'Tell me about a technical decision you made. Why did you choose it?',h:'The options, your reason, and the result.',l:'en-project'},
{id:'help',e:1,q:'How have you helped someone else in your team?',h:'One person, one situation, one result.',l:'en-speaking'},
{id:'questions',at:'last',f:1,e:1,q:'That was my last question. Do you have any questions for me?',h:'Ask two questions you really want to know the answer to.',l:'en-hr'}];

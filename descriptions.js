// Meta descriptions written by hand: what the reader gets on the page, under 155 characters.
// Read only by gh_build.js. A page missing here falls back to the first lines of its lesson.
const DESC={
'questions-react':"214 React interview questions with clear model answers, grouped by topic: hooks, effects, re-renders, keys, performance, React 19 and machine coding.",
're-effects':"useEffect interview questions with answers: cleanup order, dependency loops, Strict Mode double runs, cancelling requests, and when to skip an effect.",
're-rerender':"When does a React component re-render? The exact rules (state, parent, context), why React.memo fails, and fixes like moving state down. With a visual.",
're-hooks':"How React stores hooks, why they can't be called conditionally, and how to fix stale closures. Interview questions with answers and a step-by-step visual.",
're-output':"Predict what React logs or how many times it renders: batching, effect order, Strict Mode double logs and keys. Short snippets with explained answers.",
're-machine':"A step-by-step plan for the React machine coding round, plus practice problems: star rating, countdown timer, tic-tac-toe and nested comments.",
're-new':"What's new in React 19.2 and 19.3: Activity, useEffectEvent, View Transitions and more, with what each replaces and the interview answers to give.",
'questions-nextjs':"122 Next.js interview questions with model answers on the App Router: rendering, Server Components, caching, Server Actions, proxy.ts and Next.js 16.",
'nx-rendering':"SSR vs SSG vs ISR vs streaming in Next.js: when to use each, what makes a route dynamic, Partial Prerendering and hydration errors, with answers.",
'nx-rsc':"Server vs Client Components in the Next.js App Router: where to put 'use client', what props can cross the boundary, and how to stop server code leaking.",
'nx-upgrade':"What changed in Next.js 13, 14, 15 and 16: async params, fetch caching defaults, middleware.ts to proxy.ts and Turbopack, plus how to plan an upgrade.",
'nx-cache':"How Next.js App Router caching works: the cache layers, time-based vs on-demand revalidation, refreshing the UI after a mutation, and Next 15 changes.",
'js-output':"JavaScript output questions with explained answers: hoisting, closures in loops, this, the event loop, promises and type coercion. Predict, then check.",
'js-loop':"The JavaScript event loop explained step by step: why promises run before setTimeout, where requestAnimationFrame fits, and output questions to practise.",
'js-impl':"Implement debounce, throttle, Promise.all, memoize, flat and reduce from scratch in JavaScript, with the edge cases interviewers check for.",
'questions-typescript':"72 TypeScript interview questions with model answers: any vs unknown vs never, interface vs type, generics, narrowing, utility types and tsconfig.",
'ts-objects':"interface vs type in TypeScript: which to use and why, declaration merging, excess property checks, index signatures and readonly, with interview answers.",
'sc-forms':"How to block paste in a password field, why you usually shouldn't, and what really happens when a user types a script tag. Answers with safe code.",
'sc-react':"Scenario-based React interview questions with answers: endless API calls, a form showing the wrong user, inputs losing focus, wrong rows after sorting.",
'sc-next':"Scenario-based Next.js interview questions with answers: one user seeing another's cached data, missing env variables, stale CMS pages, and slow builds.",
};

@@ te-strategy
What is a smoke test? :: A very small set of checks that the most important things work at all: the app loads, login works, the main page shows data. It runs quickly after each deployment and tells you whether to roll back.
What's the difference between regression testing and retesting? :: Retesting checks that one specific bug is fixed. Regression testing checks that the change didn't break anything that used to work. Automated suites mainly do the second.
@@ te-unit
Should you test private functions? :: Normally not directly. Test them through the public function that uses them. If a private part is complex enough to need its own tests, move it to its own module with a clear interface.
How do you test code that uses the current date or random values? :: Set the clock with fake timers, or pass the date and random source in as arguments. Fix the time zone for the test run too, or tests pass locally and fail in CI.
@@ te-doubles
How do you mock window.matchMedia or IntersectionObserver? :: jsdom doesn't provide them, so define a simple fake in the test setup file. If the behaviour really depends on them, run that test in a real browser instead.
What's wrong with a test that has ten mocks? :: It mostly tests the mocks, and breaks on every refactor. It usually means the unit has too many dependencies. Split the code, or test at a higher level with only the network mocked.
@@ te-network
How do you test a loading state reliably? :: Delay the response in the handler, assert that the loading indicator is shown, then wait for the result. Without a delay, the state may pass too quickly to see.
How do you test optimistic updates? :: Make the request slow, perform the action and check that the interface changes at once. Then return an error and check that it goes back to the old state and shows a message.
@@ te-component
How do you test a component that uses a portal, such as a modal? :: Use `screen`, which searches the whole document body, instead of the render container. Check the role `dialog`, its name, the focus and closing with Escape.
How much should one test cover? :: One behaviour from the user's point of view. Several assertions are fine if they describe the same result. If the name needs "and" several times, split it.
@@ te-e2e
What is the Page Object pattern, and do you still need it? :: A class that wraps the locators and actions of a page, so a change is made in one place. It helps in large suites. With role-based locators, small helper functions or fixtures are often enough.
How do you test emails or one-time codes? :: Use a test inbox service or an API on the test environment that returns the last message. Allow a fixed code only in the test environment, never in production.
@@ te-visual
Pixel comparison vs perceptual comparison? :: Pixel comparison counts pixels that differ, so anti-aliasing can cause false alarms. Perceptual algorithms ignore differences that people can't see. Both need a sensible threshold.
Which components deserve visual tests? :: Shared design-system components in their main states, charts, and a few key pages. Content that changes often creates more noise than value.
@@ te-practice
How do you convince a team to write tests? :: Show the cost of recent bugs, make the first tests easy with good helpers, require a test with each bug fix, and keep the suite fast. Rules without good tools only create resentment.
What would you do with a suite that takes an hour? :: Measure which tests are slowest, move edge cases from end-to-end to integration tests, run in parallel, run only affected tests on pull requests, and delete duplicates.
@@ to-git
What is the staging area for? :: It lets you choose exactly what goes into the next commit, even parts of a file with `git add -p`. That keeps commits focused when you've made several changes.
What is a detached HEAD? :: `HEAD` points at a commit and not at a branch, for example after checking out a tag. New commits belong to no branch and may be lost. Create one with `git switch -c name`.
@@ to-gitteam
What does cherry-pick do? :: It copies one commit onto the current branch as a new commit. A typical use is bringing a fix to a release branch. Overusing it creates duplicate commits and confusing history.
How do you split a huge pull request? :: Start with changes that don't alter behaviour, such as refactoring and types. Then add the parts in layers, hidden behind a flag, each small enough to review and safe to merge alone.
@@ to-npm
What is npx? :: It runs a command from a package, using the local version if there is one and otherwise downloading it temporarily. Check the name carefully, because it runs code from the registry.
What are overrides in package.json? :: A way to force a version of a transitive dependency, for example to get a security fix before its parent updates. Add a comment or ticket, and remove it when it's no longer needed.
@@ to-bundlers
What is hot module replacement? :: The dev server sends only the changed module and the page swaps it without a full reload, keeping state where possible. If no module accepts the update, the page reloads.
Development build vs production build? :: Development builds have readable code, warnings and source maps. Production builds are minified, tree-shaken and split, with warnings removed through `process.env.NODE_ENV`. Never measure performance on a development build.
@@ to-transpile
Are source maps a security problem? :: They reveal your original source, including comments, which some companies don't want. They don't create a vulnerability by themselves, since the bundle is public anyway. Upload them to your error tracker and don't publish them.
What is differential serving? :: Sending modern code to modern browsers and a transpiled version to older ones, traditionally with `type="module"` and `nomodule`. Today most teams choose one modern target, because old browsers are rare.
@@ to-lint
How do you write a custom lint rule, and when is it worth it? :: A rule visits nodes of the syntax tree and reports a pattern, optionally with a fix. It's worth it for a mistake that keeps coming back in reviews, such as calling `fetch` directly instead of your API client.
What is an editorconfig file? :: A small file that sets indentation, line endings and encoding for every editor. It complements a formatter, and is useful for file types the formatter doesn't handle.
@@ to-cicd
How do you roll back a frontend deployment? :: Keep earlier builds, so a rollback only points traffic to the previous one and clears the cache of the HTML. Check that the old frontend still works with the current API, since the backend may have moved on.
What is the difference between a container and a static deployment? :: Static files go to a CDN with no server to run, which is cheap and quick. A container runs a Node server for server rendering or APIs, and needs scaling, health checks and monitoring.
@@ to-release
What is the difference between logging, metrics and tracing? :: Logs are individual events with details. Metrics are numbers over time, good for alerts. Traces follow one request through several services. You notice a problem with metrics, locate it with traces and explain it with logs.
How do you run an A/B test properly? :: Decide the main metric and the sample size in advance, split users consistently, run for whole weeks, and don't stop as soon as the result looks good. Also watch errors and performance in each group.
@@ sd-intro
How should you divide 45 minutes? :: About 5 for requirements, 10 for architecture, 10 for data and API, and 15 to 20 for deep dives, with a few minutes to summarise. Tell the interviewer your plan and ask which area they want to explore.
What do you do if you don't know a technology the interviewer mentions? :: Say so, ask for the property that matters (is it real-time, is it consistent?), and reason from that. Pretending is easy to spot and costs more than not knowing.
What makes an answer sound senior? :: Naming trade-offs without being asked, choosing the simplest design that meets the need, thinking about failure, accessibility and measurement, and saying what you'd leave for later.
@@ sd-req
Which numbers should you ask for? :: The number of users and items, how often data changes, typical devices and networks, payload sizes, and the speed they expect. Use only those that change the design.
How do you decide what's in the first version? :: Choose the smallest set that gives the main user value, list the rest as out of scope, and check that the design doesn't block it later. Ask the interviewer to confirm.
Give examples of non-functional requirements with numbers. :: LCP under 2.5 seconds at the 75th percentile on a mid-range phone, INP under 200ms, works offline for reading, WCAG 2.2 AA, supports the last two versions of major browsers, error rate below 0.1%.
@@ sd-arch
How do you organise folders in a large React app? :: By feature (`features/cart`, `features/search`) with shared components and utilities apart. Each feature exposes a public entry file, and lint rules prevent reaching into others. Grouping only by type stops scaling early.
What belongs in a data layer? :: The API client, authentication headers, retries, error mapping, response validation, caching and query keys. Components then ask for data through hooks and don't know about HTTP.
How do you make an architecture decision that others accept? :: Write down the context, two or three options and their costs, try the riskiest part in a short prototype, invite comments, then record the decision. Review it after some time.
@@ sd-api
How do you design an API for a page that needs data from five services? :: Use a BFF or GraphQL gateway, so the browser makes one request and gets only what it needs. Allow partial results, so that one slow or failed service doesn't block the page.
How should an API report errors to the frontend? :: With a proper status code, a stable machine-readable code, a message for developers, field errors for forms and a request id for support. The frontend turns the code into translated text.
@@ sd-state
How do you keep a detail page and a list in sync after an edit? :: Normalise by id so that both read the same entity, or invalidate both queries. Writing the server's response into the cache avoids an extra request.
What is an entity cache, and what is the hard part? :: A store that keeps each object once by type and id, as Apollo does. Reading is easy. Knowing which lists a new or deleted item belongs to is the hard part, and often needs a refetch.
How do you handle two people editing the same record? :: Send a version or ETag with the update. If it's outdated, the server returns 409 or 412, and the interface shows the difference and lets the user choose. Use real-time merging only when the product needs it.
@@ sd-perf
What would you measure first? :: Real users' LCP, INP and CLS by page and device, then a trace of the worst page. Decide whether the time goes to the server, network, JavaScript or rendering before changing anything.
How do you reduce JavaScript on a content site? :: Render on the server, load interactive parts only where needed, remove heavy libraries, delay third-party scripts and split by route. Check the result with a budget in CI.
How do you handle slow networks and weak devices? :: Send less: small images, little JavaScript, important content first. Show skeletons with the right size, cache aggressively, let people retry, and test on a cheap phone with throttling.
@@ sd-feed
How do you handle likes in a feed? :: Update the button at once, send the request in the background, and undo it with a message if it fails. Ignore or merge quick repeated taps, and make the request idempotent, such as "set liked to true".
How do you restore the scroll position when someone comes back from a post? :: Keep the loaded pages in a cache and save the scroll offset or first visible item. Restore it before painting. Opening posts in an overlay route avoids the problem.
How would you support images and video in the feed? :: Reserve space from known dimensions, use responsive images and lazy loading, and play video muted only when it's visible. Pause off-screen video, and respect data-saver and reduced-motion settings.
@@ sd-auto
Where should autocomplete results be cached? :: In memory by query, with a short lifetime and a size limit. The HTTP cache or CDN helps for popular, non-personal queries. Results for "rea" can be filtered locally for "reac" only if the list was complete.
How do you highlight the matched text safely? :: Split the text into parts and render the match in a `mark` element. Don't build an HTML string. Escape the query before using it in a regular expression.
What should the component's API look like? :: A function that loads options, a render function for an item, controlled or uncontrolled value, callbacks for change and select, debounce and minimum length settings, and slots for empty and error states.
@@ sd-chat
How do you show messages that haven't been sent yet? :: Add them at once with a temporary client id and a "sending" state. When the server confirms, replace the id. If it fails, show a retry button, and keep unsent messages in IndexedDB.
How do you load older messages without the view jumping? :: Fetch by cursor when the user nears the top, measure the height before and after inserting, and correct the scroll position, or rely on CSS scroll anchoring where it works.
How do you implement a typing indicator? :: Send a throttled "typing" event, at most every few seconds, and hide the indicator if no event arrives for about five. Don't store these events, and don't send them in very large groups.
@@ sd-grid
How do you make a virtualised grid accessible? :: Use the grid role with `aria-rowcount` and `aria-rowindex`, so that screen readers know the full size. Support arrow keys with one tab stop, and keep the focused row rendered even when it scrolls out.
How do you export a million rows? :: Let the server create the file in the background and tell the user when it's ready. The browser holds only the rows it has loaded, and building a huge file would freeze it or run out of memory.
How do you save a user's column layout? :: Store order, width, visibility and sorting with a version number, in their account if it should follow them across devices or in localStorage otherwise. Handle columns that no longer exist.
@@ sd-cross
How do you design error handling for a whole app? :: Define types of error (network, permission, validation, unexpected), map them in the API layer, show each in a consistent way, contain crashes with boundaries, and report them with release and user context.
How do you make accessibility part of the process? :: Build it into shared components, include it in design reviews and the definition of done, run automatic checks in CI, test key journeys by hand, and include disabled users in research.
What would you log from the frontend? :: Errors with stack and release, web vitals, failed API calls, and important steps in key journeys. Sample high-volume events, leave out personal data, and include a trace id to match backend logs.
@@ sd-scale
How do teams share code without slowing each other down? :: Keep shared packages small with clear owners, use semantic versioning or a monorepo with automatic checks, offer codemods for breaking changes, and copy code when sharing would cost more than it saves.
How do you keep micro-frontends consistent? :: With a shared design system, agreed routing and authentication, a small contract for events, shared versions of React and performance budgets for each team.
How do you measure whether a design system is successful? :: By adoption (share of screens using it), fewer one-off components, time to build a feature, accessibility problems found, and what teams say. The number of components says little.
@@ ir-complexity
What is amortised complexity? :: The average cost over many operations. `push` is usually O(1), but sometimes the array has to grow and copy everything. Spread over all pushes, that's still O(1) each.
What's the complexity of rendering a list in React? :: Creating elements and comparing them is O(n) in the number of rendered items. Keys let React match items without comparing every pair. Virtualisation reduces n to the visible rows.
@@ ir-patterns
Check whether two strings are anagrams. :: Count the characters of the first in a Map, subtract those of the second, and check that all counts are zero. It's O(n), compared with O(n log n) for sorting both. Compare lengths first.
Find the maximum sum of a contiguous subarray. :: Kadane's algorithm: for each number, choose between extending the current run and starting again, `cur = Math.max(x, cur + x)`, and remember the best. O(n) time and O(1) space. Start from the first element so that all-negative input works.
@@ ir-trees
Find the maximum depth of a tree. :: `const depth = n => n ? 1 + Math.max(0, ...(n.children ?? []).map(depth)) : 0`. Each node is visited once, so it's O(n), with stack space equal to the height.
Implement getElementsByClassName. :: Walk the tree depth-first from the root, and collect elements whose `classList` contains the name. Visit `children` and not `childNodes`, because text nodes have no classes. It's O(n) in the number of elements.
@@ ir-otp
How would you build a resend timer? :: Store the time when resending is allowed, calculate the seconds left on each tick, and disable the button until then. Announce it politely and not every second. The server must limit requests as well.
Controlled or uncontrolled: how would you design the API? :: Support both: `value` with `onChange` for controlled use, and `defaultValue` otherwise. Add `onComplete`, `length`, `disabled` and an error message. A small API with sensible defaults is easier to explain.
@@ ir-explorer
How would you add drag and drop to move files? :: Keep the dragged id in state, highlight valid folders, and change two `childIds` arrays on drop. Prevent moving a folder into itself or its descendants. Offer a "Move to" menu for keyboard users.
How would you test this component? :: With user actions: expand a folder and see its files, add one and find it in the list, rename with Enter, cancel with Escape, and delete a folder with its contents. Test the reducer separately for edge cases.
@@ ir-vanilla
Build a tabs component: what behaviour do you need? :: Roles `tablist`, `tab` and `tabpanel`, `aria-selected`, arrow keys to move between tabs, one tab stop with a roving tabindex, and panels linked by id. Keep the active tab in the URL if people will share it.
How do you build a carousel that isn't annoying? :: Use CSS scroll snapping, real buttons for previous and next, and no automatic movement, or at least a pause button. Announce the position, and keep hidden slides out of the tab order.
@@ ir-behaviour
Tell me about a time you received difficult feedback. :: Say what the feedback was without softening it, how you checked whether it was fair, what you changed, and evidence that it helped. Avoid stories in which the feedback turns out to be wrong.
What is your biggest weakness? :: Name a real one that isn't central to the job, and the concrete habit you use to manage it, such as writing a short plan because you tend to start coding too early. Skip disguised strengths.
Where do you see yourself in five years? :: Describe the direction: deeper technical responsibility or leading people, and the skills you want to build. Connect it to what this role offers. A precise job title isn't needed.
@@ ir-lead
How do you handle a disagreement with a product manager about a deadline? :: Find out why the date matters, show the work and risks in plain words, and offer options: fewer features, a staged release or more time. Agree on one, write it down, and report early if it slips.
How do you hire or interview frontend engineers? :: Decide what the role needs, use the same questions and scoring for everyone, prefer realistic tasks to puzzles, and look for reasoning and collaboration. Write notes before discussing candidates, to reduce bias.
How do you grow junior engineers? :: Give them tasks slightly beyond their current level with a clear goal, pair at the start, review kindly and explain why, then widen their ownership. Praise specific things, and discuss progress regularly.

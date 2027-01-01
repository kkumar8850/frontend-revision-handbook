#!/usr/bin/env bash
# Assembles index.html (single-file app) from the source parts.
set -e
cd "$(dirname "$0")"
node content_build.js   # content/*.md -> ext_new.js
node solutions_build.js  # content/solutions.md -> solutions.js
node samples_build.js   # sample questions for the mock interview pages -> mock_samples.js
cat part2.js part3.js part5a.js part5b.js merge.js ext_html.js ext_js1.js ext_js2.js ext_next.js ext_sd.js ext_react.js ext_rest1.js ext_rest2.js ext_new.js answers.js guides.js seo.js ai_config.js pages.js roles.js mock_samples.js mocks.js english_bank.js english_pages.js account_pages.js engine.js preparation.js home.js engine2.js levels.js practice.js problems.js solutions.js sample_db.js coding_pages.js pviz.js pfilm.js pkit.js pscenes.js editor.js compiler_examples.js java_run.js coding.js interview-score.js interview-bank.js interview.js english.js account.js feedback.js viz1.js viz2.js viz3.js viz4.js viz5.js viz6.js viz7.js viz8.js viz9.js viz10.js viz11.js viz12.js | sed 's#</script#<\\/script#g; s#</style#<\\/style#g' > all.js
{
cat part1.html part4.css part7.css home.css preparation.css pages.css coding.css account.css
echo '<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js"></script>'
echo '<script>'
echo '{'
cat all.js
echo "window.addEventListener('hashchange',route);route();"
echo '}'
echo '</script>'
echo '</body></html>'
} > index.html

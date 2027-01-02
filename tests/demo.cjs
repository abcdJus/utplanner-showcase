const assert = require('node:assert/strict');
const { test } = require('node:test');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const demo = pathToFileURL(resolve(__dirname, '../demo/index.html')).href;

async function checkView(page, lang) {
  assert.equal(await page.locator('html').getAttribute('lang'), lang);
  assert.match(await page.locator('h1').innerText(), lang === 'ko' ? /[가-힣]/ : /[A-Za-z]/);
  const project = 'https://github.com/abcdJus/utplanner-showcase';
  const link = await page.locator('#project-link').getAttribute('href');
  assert.equal(link, lang === 'en' ? project + '/blob/main/README.en.md' : project);
  assert.equal(await page.locator('#portfolio-link').getAttribute('href'),
    'https://minseupkimportfolio.netlify.app/#project-utplanner');
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(width <= page.viewportSize().width, `${lang} layout overflows at ${page.viewportSize().width}px`);
}

test('UTPlanner works offline in Korean and English', async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    const context = await browser.newContext({ offline: true, serviceWorkers: 'block' });
    const errors = [];
    // Only this standalone HTML file may load, including its language query.
    await context.route('**/*', route => {
      if (route.request().url().split('?')[0] === demo) return route.continue();
      errors.push('unexpected request');
      return route.abort();
    });
    await context.routeWebSocket('**/*', socket => {
      errors.push('unexpected WebSocket');
      return socket.close();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror', error => errors.push(error.name));
    page.on('console', message => {
      if (message.type() === 'error') errors.push('console error');
    });
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(demo);
      await checkView(page, 'ko');
      await page.getByRole('button', { name: 'English', exact: true }).click();
      await checkView(page, 'en');
      await page.goto(demo + '?lang=en');
      await checkView(page, 'en');
      await page.getByRole('button', { name: '한국어', exact: true }).click();
      await checkView(page, 'ko');
      await exercise(page);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

async function exercise(page) {
  const choose = (course, term) => page.locator(`input[name="course${course}"][value="${term}"]`).check();
  const selection = () => page.locator('input:checked').evaluateAll(inputs => inputs.map(i => i.value).join(''));
  assert.equal(await selection(), '121');
  assert.equal(await page.locator('#verdict').innerText(), '렌즈 실험이 너무 늦습니다');
  await choose(2, 1);
  assert.equal(await page.locator('#verdict').innerText(), '학점 한도를 초과했습니다');
  await page.locator('[data-lang="en"]').click();
  await checkView(page, 'en');
  assert.equal(await selection(), '111');
  assert.equal(await page.locator('tfoot .over').innerText(), '1.5');

  // Term 0 is fall, 1 winter and 2 summer. The completed fall course is fixed.
  const valid = new Set(['112', '211', '212', '221']);
  const terms = [0, 1, 2];
  for (const studio of terms) {
    await choose(1, studio);
    for (const lab of terms) {
      await choose(2, lab);
      for (const walk of terms) {
        await choose(3, walk);
        const plan = `${studio}${lab}${walk}`;
        const credits = terms.map(term => [0, studio, lab, walk].filter(t => t === term).length / 2);
        assert.deepEqual(await page.locator('tfoot td').allTextContents(), credits.map(n => n.toFixed(1)), plan);
        const failures = await page.locator('#rules li').evaluateAll(items => items.map(i => i.classList.contains('fail')));
        assert.deepEqual(failures, [studio === 0, lab > studio, !lab || !walk, Math.max(...credits) > 1], plan);
        assert.equal(await page.locator('#badge.ok').count(), Number(valid.has(plan)), plan);
      }
    }
  }

  const suggestions = new Set();
  for (let i = 1; i <= valid.size; i++) {
    assert.equal(await page.locator('#position').innerText(), `Plan ${i} of 4`);
    await page.locator('#apply').click();
    assert.ok(await page.locator('#apply').isDisabled());
    assert.equal(await page.locator('#verdict').innerText(), 'This plan works');
    suggestions.add(await selection());
    await page.locator('#next').click();
  }
  assert.deepEqual(suggestions, valid);
  assert.equal(await page.locator('#position').innerText(), 'Plan 1 of 4');
  await page.locator('#reset').click();
  assert.equal(await selection(), '121');
  await page.locator('#apply').click();
  await page.reload();
  assert.equal(await selection(), '121');
}

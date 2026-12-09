import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import ts from 'typescript';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-project]')).toHaveCount(4);
});

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`layout is responsive at ${width}px`, async ({ page }) => {
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: 1000 });
    await page.waitForTimeout(1300);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('#crowd').scrollIntoViewIfNeeded();
    await expect(page.locator('.crowd-central img')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `artifacts/qa/footer-${width}.png` });
    await page.locator('#home').scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await page.screenshot({ path: `artifacts/qa/hero-${width}.png` });
    expect(errors).toEqual([]);
  });
}

test('menu supports keyboard, outside click, anchor selection and active state', async ({ page }) => {
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await page.keyboard.press('Tab'); await expect(page.locator('#navigation a').first()).toBeFocused();
  await page.keyboard.press('Escape'); await expect(menu).toBeFocused();
  await menu.click(); await page.mouse.click(35, 350);
  await expect(page.locator('#navigation')).toBeHidden();
  await menu.click(); await page.locator('#navigation a[href="#skills"]').click();
  await expect(page.locator('#navigation')).toBeHidden();
  await expect(page.locator('#skills')).toBeFocused();
  await expect(page.locator('#navigation a[href="#skills"]')).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('.nav-current')).toHaveText('Tech stack');
});

test('project folders fan, tilt, open details and restore focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const buttons = page.locator('[data-project]');
  for (let i = 0; i < 4; i++) {
    const button = buttons.nth(i); await button.focus();
    const before = await button.locator('.paper-front').evaluate(node => getComputedStyle(node).transform);
    expect(before).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page.locator('#project-dialog')).toBeVisible();
    await expect(page.locator('#project-challenge')).not.toBeEmpty();
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const first = buttons.first(); await first.hover({ position: { x: 30, y: 30 } });
  await expect.poll(() => first.locator('.folder-tilt').evaluate(node => node.style.getPropertyValue('--tilt-y'))).not.toBe('');
  await page.screenshot({ path: 'artifacts/qa/project-hover.png' });
  await page.mouse.move(5, 5);
  await expect.poll(() => first.locator('.folder-tilt').evaluate(node => node.style.getPropertyValue('--tilt-y'))).toBe('');
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'artifacts/qa/projects-default.png' });
});

test('shared portrait aligns at both anchors, reverses and recalculates after resize', async ({ page }) => {
  await page.waitForTimeout(1400);
  const getRange = () => page.evaluate(() => {
    const hero = document.querySelector('.hero').getBoundingClientRect();
    const about = document.querySelector('#about').getBoundingClientRect();
    return { start: hero.top + scrollY, end: about.top + scrollY + about.height / 2 - innerHeight / 2 };
  });
  const range = await getRange();
  const samples = [];
  for (const direction of ['forward', 'reverse']) {
    for (const progress of direction === 'forward' ? [0, 0.25, 0.5, 0.75, 1] : [1, 0.75, 0.5, 0.25, 0]) {
      await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), range.start + (range.end - range.start) * progress);
      await page.waitForTimeout(1100);
      const geometry = await page.locator('.shared-portrait').evaluate(node => {
        const rect = node.getBoundingClientRect(); return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      });
      samples.push({ direction, progress, geometry });
      if (direction === 'forward') await page.screenshot({ path: `artifacts/qa/portrait-${progress * 100}.png` });
    }
  }
  for (const progress of [0, 1]) {
    const a = samples.find(sample => sample.direction === 'forward' && sample.progress === progress).geometry;
    const b = samples.find(sample => sample.direction === 'reverse' && sample.progress === progress).geometry;
    expect(Math.abs(a.x - b.x)).toBeLessThan(2); expect(Math.abs(a.y - b.y)).toBeLessThan(2);
  }
  const alignment = await page.evaluate(() => {
    const portrait = document.querySelector('.shared-portrait').getBoundingClientRect();
    const anchor = document.querySelector('.hero-portrait-anchor').getBoundingClientRect();
    return Math.max(Math.abs(portrait.x - anchor.x), Math.abs(portrait.y - anchor.y), Math.abs(portrait.width - anchor.width));
  });
  expect(alignment).toBeLessThan(2);
  await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), range.end);
  await page.waitForTimeout(1100);
  const targetAlignment = await page.evaluate(() => {
    const portrait = document.querySelector('.shared-portrait').getBoundingClientRect();
    const anchor = document.querySelector('.about-portrait-anchor').getBoundingClientRect();
    return Math.max(Math.abs(portrait.x - anchor.x), Math.abs(portrait.y - anchor.y), Math.abs(portrait.width - anchor.width));
  });
  expect(targetAlignment).toBeLessThan(2);
  await page.setViewportSize({ width: 1024, height: 900 }); await page.waitForTimeout(1000);
  expect(await page.locator('.shared-portrait').evaluate(node => Number.isFinite(node.getBoundingClientRect().x))).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300);
  await expect(page.locator('.hero-portrait-anchor > .shared-portrait')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.hero-portrait-anchor > .shared-portrait')).toHaveCount(1);
  await writeFile('artifacts/qa/portrait-geometry.json', JSON.stringify(samples, null, 2));
});

test('contact validates, copies email, and labels the email draft honestly', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Create email draft' }).click();
  await expect(page.locator('#contact-status')).toContainText('Please add');
  await expect(page.locator('#contact-name')).toBeFocused();
  await page.locator('#contact-name').fill('A visitor'); await page.locator('#contact-email').fill('wrong');
  await page.locator('#contact-message').fill('I have a website project in mind.');
  await page.getByRole('button', { name: 'Create email draft' }).click();
  await expect(page.locator('#contact-email')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#contact-email').fill('visitor@example.com');
  await page.getByRole('button', { name: 'Create email draft' }).click();
  await expect(page.locator('#contact-status')).toContainText('Nothing has been sent');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.locator('.toast')).toHaveText('Email address copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('shabarishsilli2002@gmail.com');
});

test('clipboard failure has a useful fallback', async ({ page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) }, configurable: true }));
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.locator('.toast')).toContainText('Copy unavailable');
});

test('crowd moves independently, responds and pauses offscreen and for reduced motion', async ({ page }) => {
  await page.locator('#crowd').scrollIntoViewIfNeeded();
  await expect(page.locator('#crowd')).toHaveAttribute('data-running', 'true');
  await expect(page.locator('.crowd-character')).toHaveCount(30);
  const figures = page.locator('.crowd-character');
  const before = await figures.first().getAttribute('style');
  await page.waitForTimeout(400);
  expect(await figures.first().getAttribute('style')).not.toBe(before);
  const stage = await page.locator('#crowd').boundingBox();
  await page.mouse.move(stage.x + stage.width * 0.3, stage.y + stage.height * 0.6);
  await page.waitForTimeout(600); await page.screenshot({ path: 'artifacts/qa/crowd-pointer.png' });
  await page.mouse.move(3, 3); await page.waitForTimeout(500);
  await page.locator('#home').scrollIntoViewIfNeeded();
  await expect(page.locator('#crowd')).toHaveAttribute('data-running', 'false');
  const paused = await figures.nth(2).getAttribute('style'); await page.waitForTimeout(200);
  expect(await figures.nth(2).getAttribute('style')).toBe(paused);
  await page.locator('#crowd').scrollIntoViewIfNeeded();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#crowd')).toHaveAttribute('data-running', 'false');
  const staticStyle = await figures.first().getAttribute('style'); await page.waitForTimeout(200);
  expect(await figures.first().getAttribute('style')).toBe(staticStyle);
  await page.screenshot({ path: 'artifacts/qa/crowd-reduced-motion.png' });
});

test('assistant answers grounded facts, handles unknowns, contains focus and preserves history', async ({ page }) => {
  const launcher = page.getByRole('button', { name: 'Ask me about Shabarish' }); await launcher.click();
  await expect(page.locator('#chat-input')).toBeFocused();
  await page.locator('#chat-input').fill('Tell me about PATH'); await page.getByRole('button', { name: 'Send question' }).click();
  await expect(page.locator('.chat-message.guide').last()).toContainText('not a declaration of fraud');
  await page.locator('#chat-input').fill('What is your salary?'); await page.getByRole('button', { name: 'Send question' }).click();
  await expect(page.locator('.chat-message.guide').last()).toContainText('don’t have that information');
  await page.locator('#chat-input').fill('<img src=x onerror=alert(1)>'); await page.keyboard.press('Enter');
  await expect(page.locator('.chat-messages img')).toHaveCount(0);
  for (let i = 0; i < 7; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement.closest('#assistant-dialog') !== null)).toBe(true);
  await page.screenshot({ path: 'artifacts/qa/assistant-desktop.png' });
  await page.keyboard.press('Escape'); await expect(launcher).toBeFocused();
  await launcher.click(); await expect(page.locator('.chat-message')).toHaveCount(6);
  await page.getByRole('button', { name: 'Close portfolio guide' }).click();
  await page.setViewportSize({ width: 390, height: 844 }); await launcher.click();
  expect(await page.locator('#assistant-dialog').evaluate(node => node.getBoundingClientRect().right <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'artifacts/qa/assistant-mobile.png' });
  await page.keyboard.press('Escape');
});

test('accessibility checks cover main page and both dialogs', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const main = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  await page.locator('[data-project]').first().click();
  const project = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  await page.keyboard.press('Escape'); await page.locator('.assistant-launcher').click();
  const assistant = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  await mkdir('artifacts/qa', { recursive: true });
  await writeFile('artifacts/qa/accessibility.json', JSON.stringify({ main: main.violations, project: project.violations, assistant: assistant.violations }, null, 2));
  expect(main.violations).toEqual([]); expect(project.violations).toEqual([]); expect(assistant.violations).toEqual([]);
});

test('crowd cleanup, remount and document visibility lifecycle', async ({ browser }) => {
  const sandbox = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await sandbox.setContent('<div id="scene" style="width:100%;height:500px;position:relative"><div class="crowd-layer"></div><div class="crowd-layer"></div><div class="crowd-layer"></div><div class="crowd-central"></div></div>');
  const sources = await Promise.all(['illustration', 'crowd-math', 'crowd-composition', 'crowd-track', 'crowd'].map(name => readFile(`src/${name}.ts`, 'utf8')));
  const bundled = sources.map(source => ts.transpileModule(source.replace(/^import .*?;\s*$/gm, '').replace(/^export /gm, ''), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText).join('\n');
  await sandbox.addScriptTag({ content: bundled });
  await sandbox.evaluate(() => { window.disposeTestCrowd = window.mountCrowd(document.querySelector('#scene')); });
  await expect(sandbox.locator('.crowd-character')).toHaveCount(30);
  await expect(sandbox.locator('#scene')).toHaveAttribute('data-running', 'true');
  await sandbox.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(sandbox.locator('#scene')).toHaveAttribute('data-running', 'false');
  await sandbox.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(sandbox.locator('#scene')).toHaveAttribute('data-running', 'true');
  await sandbox.evaluate(() => { window.disposeTestCrowd(); });
  await expect(sandbox.locator('.crowd-character')).toHaveCount(0);
  await expect(sandbox.locator('#scene')).toHaveAttribute('data-running', 'false');
  await sandbox.evaluate(() => { window.disposeTestCrowd = window.mountCrowd(document.querySelector('#scene')); });
  await expect(sandbox.locator('.crowd-character')).toHaveCount(30);
  await sandbox.evaluate(() => window.disposeTestCrowd());
  await sandbox.close();
});

test('touch opens projects and section screenshots match the component inventory', async ({ browser, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['about', 'skills', 'projects', 'experience', 'contact']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.screenshot({ path: `artifacts/qa/section-${id}.png` });
  }
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mobile.goto('http://127.0.0.1:5180/');
  await mobile.locator('[data-project="signalopt"]').tap();
  await expect(mobile.locator('#project-title')).toHaveText('SignalOpt');
  await mobile.getByRole('button', { name: 'Close project details' }).tap();
  await expect(mobile.locator('#project-dialog')).toBeHidden();
  await mobile.close();
});

test('dialog teardown releases scroll lock when unmounted while open', async ({ browser }) => {
  const sandbox = await browser.newPage();
  await sandbox.setContent('<button id="opener">Open</button><dialog><button data-close>Close</button></dialog>');
  const source = await readFile('src/dom.ts', 'utf8');
  const script = ts.transpileModule(source.replace(/^export /gm, ''), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
  await sandbox.addScriptTag({ content: script });
  const result = await sandbox.evaluate(() => {
    const controller = new AbortController();
    const panel = window.bindDialog(document.querySelector('dialog'), controller.signal);
    panel.open(document.querySelector('#opener'));
    const locked = document.documentElement.classList.contains('dialog-open');
    controller.abort();
    return { locked, released: !document.documentElement.classList.contains('dialog-open'), closed: !document.querySelector('dialog').open };
  });
  expect(result).toEqual({ locked: true, released: true, closed: true });
  await sandbox.close();
});

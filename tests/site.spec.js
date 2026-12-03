import {test,expect} from '@playwright/test';

import AxeBuilder from '@axe-core/playwright';


async function start(page){await page.goto('/');
await expect(page.locator('.hero h1')).toBeVisible()}
async function launchBooking(page){await page.locator('[data-book]:visible').first().click()}
async function launchAppointments(page){if(page.viewportSize().width<700){await page.locator('.menu-toggle').click();
await page.locator('#mobile-menu [data-appointments]').click()}else await page.locator('.desktop-nav [data-appointments]').click()}
async function flowToDetails(page){await launchBooking(page);
await page.getByRole('button',{name:/Bicutan/}).click();
await page.getByRole('button',{name:/General Dentistry/}).click();
await page.getByRole('radio',{name:/^\d{2}:\d{2}$/}).first().click();
await page.getByRole('button',{name:'Your details'}).click()}
async function fullFlow(page){await flowToDetails(page);
await page.getByLabel('Name').fill('Alex Example');
await page.getByLabel('Mobile number').fill('0917 123 4567');
await page.getByRole('button',{name:'Review'}).click();
await expect(page.getByRole('heading',{name:'Review'})).toBeVisible();
await page.getByRole('button',{name:'Confirm request'}).click();
await expect(page.locator('.confirm-text')).toContainText('Request no. DJ-');
const messenger = page.locator('#booking-sheet').getByRole('link', { name: 'Open Messenger' });
await expect(messenger).toHaveCount(1);
await expect(messenger).toHaveAttribute('href', 'https://www.messenger.com/t/908062262608584')}

test('smoke, no horizontal overflow, and no stuck hidden content after scrolling',async({page})=>{
  const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await start(page);

  await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
await page.waitForTimeout(350);
const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,hidden:[...document.querySelectorAll('[data-reveal]')].filter(e=>getComputedStyle(e).opacity==='0').length}));
expect(result.overflow).toBe(false);
expect(result.hidden).toBe(0);
expect(errors).toEqual([]);

  if(page.viewportSize().width<700)await expect(page.locator('.mobile-cta')).toBeVisible();

});


test('full appointment request, saved item, cancel and clear',async({page})=>{await start(page);
await fullFlow(page);
await expect(page.locator('#booking-sheet .step-content h3')).toHaveText(/Request no\./);
await expect(page.locator('.confirm-text')).toContainText('Alex Example');
await page.getByRole('button',{name:'Close'}).click();
await launchAppointments(page);
await expect(page.getByText('Saved only on this device')).toBeVisible();
await expect(page.getByText(/DJ-/)).toBeVisible();
await page.getByRole('button',{name:'Reschedule'}).click();
await expect(page.getByRole('heading',{name:'Preferred date & time'})).toBeVisible();

});


test('cancel and clear remove saved requests from this device',async({page})=>{await start(page);
await fullFlow(page);
await page.getByRole('button',{name:'Close'}).click();
await launchAppointments(page);
page.once('dialog',d=>d.accept());
await page.getByRole('button',{name:'Cancel'}).click();
await expect(page.getByText(/DJ-/)).toHaveCount(0);
await page.getByRole('button',{name:'Close'}).click();
await fullFlow(page);
await page.getByRole('button',{name:'Close'}).click();
await launchAppointments(page);
page.once('dialog',d=>d.accept());
await page.getByRole('button',{name:'Clear all'}).click();
await expect(page.getByText(/DJ-/)).toHaveCount(0)});


test('prefill recognized and unrecognized links',async({page})=>{await page.goto('/?branch=calamba&service=braces#book');
await expect(page.locator('#booking-sheet').getByRole('heading',{name:'Branch',exact:true})).toBeVisible();
await expect(page.getByRole('button',{name:/Calamba/})).toHaveClass(/selected/);
await page.goto('/?branch=made-up&service=made-up#book');
await expect(page.getByText('That branch/service link isn’t recognised — please choose one.')).toBeVisible()});


test('validation, Manila date math, branch slot end times and ICS',async({page})=>{
  await page.clock.install({time:new Date('2026-12-03T01:30:00.000Z')});
await page.goto('/');
await launchBooking(page);
await page.getByRole('button',{name:/Calamba/}).click();
await page.getByRole('button',{name:/General Dentistry/}).click();
await expect(page.locator('[data-day]').first()).toHaveAttribute('data-day','2026-12-03');
await expect(page.locator('[data-day]').last()).toHaveAttribute('data-day','2027-01-02');
await expect(page.getByRole('radio',{name:'11:30'})).toBeVisible();
await expect(page.getByRole('radio',{name:'11:30'})).toHaveAttribute('aria-checked','false');
await expect(page.getByRole('radio',{name:'11:00'})).toHaveCount(0);
await expect(page.getByRole('radio',{name:'18:00'})).toBeVisible();
await expect(page.getByRole('radio',{name:'18:30'})).toHaveCount(0);

  await page.goto('/?branch=southwoods#book');
await page.getByRole('button',{name:/Southwoods/}).click();
await page.getByRole('button',{name:/General Dentistry/}).click();
await expect(page.getByRole('radio',{name:'17:00'})).toBeVisible();
await expect(page.getByRole('radio',{name:'17:30'})).toHaveCount(0);
await page.getByRole('button',{name:'Your details'}).click();
await expect(page.locator('.error-summary')).toContainText('Choose a preferred time');
await page.getByRole('radio',{name:'17:00'}).click();
await page.getByRole('button',{name:'Your details'}).click();
await page.getByRole('button',{name:'Review'}).click();
await expect(page.locator('.error-summary')).toContainText('Name');

  await page.getByLabel('Name').fill('Casey');
await page.getByLabel('Mobile number').fill('not a number');
await page.getByLabel('Email').fill('bad email');
await page.getByRole('button',{name:'Review'}).click();
await expect(page.locator('.error-summary')).toContainText('Mobile number');
await expect(page.locator('.error-summary')).toContainText('Email');
await page.getByLabel('Mobile number').fill('09171234567');
await page.getByLabel('Email').fill('');
await page.getByRole('button',{name:'Review'}).click();
await page.getByRole('button',{name:'Confirm request'}).click();
const ics=await page.locator('a[download$=".ics"]').getAttribute('href');
const text=await page.evaluate(async u=>await (await fetch(u)).text(),ics);
expect(text).toContain('BEGIN:VCALENDAR\r\n');
expect(text).toContain('DTSTART:20261203T');
expect(text).toContain('DTEND:');
expect(text).toContain('Dental appointment request');
expect(text).toContain('Southwoods Avenue');
expect(text).toContain('DESCRIPTION:Appointment request awaiting confirmation.');

});

test('Manila evening defaults to the first day with available slots',async({page})=>{
  await page.clock.install({time:new Date('2026-12-03T10:45:00.000Z')});
  await page.goto('/');
  await launchBooking(page);
  await page.getByRole('button',{name:/Bicutan/}).click();
  await page.getByRole('button',{name:/General Dentistry/}).click();
  await expect(page.locator('[data-day="2026-12-03"]')).toBeDisabled();
  await expect(page.locator('[data-day="2026-12-04"]')).toHaveClass(/selected/);
  await expect(page.getByRole('radio',{name:'10:00'})).toHaveAttribute('aria-checked','false');
});

test('keyboard-only flow and hash back navigation',async({page})=>{
  await start(page);
const launch=page.locator('[data-book]:visible').first();
await page.keyboard.press('Tab');
for(let i=0;
i<20&&!(await launch.evaluate(el=>el===document.activeElement));
i++)await page.keyboard.press('Tab');
await page.keyboard.press('Enter');
await expect(page.locator('#booking-sheet').getByRole('heading',{name:'Branch',exact:true})).toBeVisible();
await page.getByRole('button',{name:/Bicutan/}).focus();
await page.keyboard.press('Enter');
await expect(page).toHaveURL(/#book\/2$/);
await page.goBack();
await expect(page).toHaveURL(/#book\/1$/);
await page.getByRole('button',{name:/Bicutan/}).focus();
await page.keyboard.press('Enter');
await page.getByRole('button',{name:/General Dentistry/}).focus();
await page.keyboard.press('Enter');
const day=page.locator('[data-day]').first(),date=await day.getAttribute('data-day');
await day.focus();
await page.keyboard.press('ArrowRight');
const expected=new Date(`${date}T12:00:00Z`);
expected.setUTCDate(expected.getUTCDate()+1);
const nextDate=expected.toISOString().slice(0,10);
await expect(page.locator(`[data-day="${nextDate}"]`)).toBeFocused();
await page.getByRole('radio',{name:/^\d{2}:\d{2}$/}).first().focus();
await page.keyboard.press('Enter');
await page.getByRole('button',{name:'Your details'}).focus();
await page.keyboard.press('Enter');
await page.getByLabel('Name').fill('Alex');
await page.getByLabel('Mobile number').fill('09171234567');
await page.getByRole('button',{name:'Review'}).focus();
await page.keyboard.press('Enter');
await page.getByRole('button',{name:'Confirm request'}).focus();
await page.keyboard.press('Enter');
await page.keyboard.press('Escape');
await expect(page.locator('#booking-sheet')).toBeHidden();

});


test('axe scans page and every booking step',async({page})=>{
  await start(page);
let results=await new AxeBuilder({page}).analyze();
expect(results.violations.filter(v=>['serious','critical'].includes(v.impact))).toEqual([]);
await page.locator('[data-book]:visible').first().click();

  for(let i=1;
i<=5;
i++){results=await new AxeBuilder({page}).include('#booking-sheet').analyze();
expect(results.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id)).toEqual([]);
if(i<5){if(i===1)await page.getByRole('button',{name:/Bicutan/}).click();
else if(i===2)await page.getByRole('button',{name:/General Dentistry/}).click();
else if(i===3){await page.getByRole('radio',{name:/^\d{2}:\d{2}$/}).first().click();
await page.getByRole('button',{name:'Your details'}).click()}else{await page.getByLabel('Name').fill('Alex');
await page.getByLabel('Mobile number').fill('09171234567');
await page.getByRole('button',{name:'Review'}).click()}}}
});


test('reduced motion leaves content visible and disables pinned smooth motion',async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});
await start(page);
await expect(page.locator('.hero')).toBeVisible();
expect(await page.locator('html').evaluate(e=>e.classList.contains('js-anim'))).toBe(false);
await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
expect(await page.locator('[data-reveal]').first().evaluate(e=>getComputedStyle(e).opacity)).toBe('1')});


test('mobile sheet keeps its actions in the viewport and hides the bottom bar',async({page})=>{test.skip(page.viewportSize().width>=700, 'The sticky bottom bar and full-screen sheet are mobile features.');
await start(page);
await fullFlow(page);
await page.getByRole('button',{name:'Close'}).scrollIntoViewIfNeeded();
await expect(page.locator('.mobile-cta')).toBeHidden();
await page.locator('.booking-sheet').evaluate(el=>el.scrollTo(0,el.scrollHeight));
const box=await page.getByRole('link',{name:'Add to calendar'}).boundingBox();
expect(box.y+box.height).toBeLessThanOrEqual(page.viewportSize().height)});


test('GSAP blocked leaves page readable and request flow available',async({page})=>{await page.route('**/assets/js/gsap*',r=>r.abort());
await start(page);
await expect(page.locator('.hero h1')).toBeVisible();
await page.locator('[data-book]:visible').first().click();
await expect(page.locator('#booking-sheet').getByRole('heading',{name:'Branch',exact:true})).toBeVisible()});


test('storage and clipboard failures do not block confirmation',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}});
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('blocked'))}})});
await start(page);
await fullFlow(page);
await expect(page.locator('#save-note')).toContainText("Couldn’t save on this device.");
await page.getByRole('button',{name:'Copy message'}).click();
await expect(page.getByText('Press and hold to copy')).toBeVisible();

});


test('facts lint on visible copy and accessibility labels',async({page})=>{await start(page);
const text=await page.locator('body').innerText();
const labels=await page.locator('[aria-label]').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label')).join(' '));
const all=`${text} ${labels}`;
expect(all).not.toMatch(/₱|\b(best|guarantee)\b|#1|\b\d[\d,]*(?:\.\d+)?\s*(?:php|pesos?)\b/i)});


test('desktop loader safety bound',async({page})=>{test.skip(page.viewportSize().width<1024, 'The desktop loader only exists at 1024px and wider.');
await start(page);
await expect(page.locator('.desktop-loader')).toHaveCount(0,{timeout:6000});
await expect(page.locator('.hero h1')).toBeVisible({timeout:6000})});


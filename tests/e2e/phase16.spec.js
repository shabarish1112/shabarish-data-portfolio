import{test,expect}from'@playwright/test';
test.beforeEach(async({page})=>{await page.goto('/');await page.evaluate(()=>document.fonts.ready);});
test('light theme keeps text readable on fixed dark surfaces',async({page})=>{
 await page.getByRole('button',{name:'Switch to light theme',exact:true}).click();
 await expect(page.locator('body')).toHaveClass(/light/);
 for(const selector of['.floating-nav .brand','.footer-info .brand','.skills .tags span:nth-child(2)','.assistant-panel'])expect(await page.locator(selector).first().evaluate(e=>getComputedStyle(e).color)).toBe('rgb(245, 245, 243)');
});
test('measured menu, translucent folder material and observed footer rolling remain accessible',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 const header=await page.locator('.floating-nav').boundingBox();expect(header.width).toBe(320);expect(header.height).toBe(60);expect(header.y).toBe(30);
 const cover=await page.locator('.folder-face').first().evaluate(e=>({background:getComputedStyle(e).backgroundColor,blur:getComputedStyle(e).backdropFilter}));expect(cover.background).toContain('0.62');expect(cover.blur).toBe('blur(12px)');
 await page.getByRole('button',{name:'Open navigation',exact:true}).click();const panel=await page.locator('#navigation').boundingBox();expect(panel.width).toBe(680);expect(panel.x).toBe(736);expect(panel.y).toBe(24);
 await page.locator('.nav-primary a').first().hover();await page.waitForTimeout(650);expect(await page.locator('.nav-primary a').first().evaluate(e=>getComputedStyle(e).color)).toBe('rgb(85, 85, 85)');await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Open navigation',exact:true})).toBeFocused();
 await page.locator('footer nav a').first().hover();await page.waitForTimeout(600);expect(await page.locator('footer nav .roll-glyph').first().evaluate(e=>getComputedStyle(e).transform)).not.toBe('none');
});
test('first-person assistant retains project context and switches subjects',async({page})=>{
 await page.getByRole('button',{name:'Ask me about Shabarish',exact:true}).click();
 await expect(page.getByRole('button',{name:'Send question',exact:true})).toBeDisabled();
 for(const[question,answer]of[['Who are you?','I am an MCA student'],['Tell me about PATH','I developed P.A.T.H.'],['What tech did you use?','For P.A.T.H., I used'],['What about Lumen?','I developed Lumen'],['What is its stack?','For Lumen'],['What is your salary?','I don’t have that information']]){await page.locator('#chat-input').fill(question);await page.getByRole('button',{name:'Send question',exact:true}).click();await expect(page.locator('.chat-message.guide').last()).toContainText(answer);}
});
test('spotlight changes its code canvas and pauses offscreen',async({page})=>{
 const canvas=page.locator('.spotlight canvas');await expect(canvas).toHaveCount(1);await page.waitForTimeout(1200);await page.mouse.move(10,10);await page.waitForTimeout(650);const first=await canvas.evaluate(e=>e.toDataURL());await page.mouse.move(720,350);await page.waitForTimeout(650);expect(await canvas.evaluate(e=>e.toDataURL())).not.toBe(first);
 await page.locator('#projects').scrollIntoViewIfNeeded();await page.waitForTimeout(600);const paused=await canvas.evaluate(e=>e.toDataURL());await page.waitForTimeout(300);expect(await canvas.evaluate(e=>e.toDataURL())).toBe(paused);
});
test('crowd completes real cycles and wraps outside the viewport, including foreground centre crossings',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.locator('#crowd').scrollIntoViewIfNeeded();await page.mouse.move(0,0);await expect(page.locator('#crowd')).toHaveAttribute('data-running','true');
 const samples=await page.evaluate(()=>new Promise(resolve=>{
  const back=document.querySelector('.crowd-back .crowd-character'),front=document.querySelector('.crowd-front .crowd-character');const result=[];
  const timer=setInterval(()=>{result.push({back:back.getBoundingClientRect().toJSON(),front:front.getBoundingClientRect().toJSON()});if(result.length===54){clearInterval(timer);resolve(result);}},250);
 }));
 let backWrap=false,frontWrap=false,centre=false;
 for(let i=1;i<samples.length;i++){
  const a=samples[i-1],b=samples[i];if(b.back.x-a.back.x < -1000){expect(a.back.x).toBeGreaterThan(1200);expect(b.back.x+b.back.width).toBeLessThan(160);backWrap=true;}
  if(b.front.x-a.front.x > 1000){expect(a.front.x+a.front.width).toBeLessThan(120);expect(b.front.x).toBeGreaterThan(1300);frontWrap=true;}
  if(b.front.x<720&&b.front.x+b.front.width>720)centre=true;
 }
 expect(backWrap).toBe(true);expect(frontWrap).toBe(true);expect(centre).toBe(true);
});

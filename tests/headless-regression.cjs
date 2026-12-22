const { chromium } = require('playwright');

const baseUrl = process.env.TEST_URL || 'http://127.0.0.1:4173/index.html';
const failures = [];

function assert(condition, message) {
  if (!condition) failures.push(message);
}

async function readGame(page, expression) {
  return page.evaluate((source) => window.eval(source), expression);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const desktop = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    let iteRequested = false;
    const bgmRequested = new Set();
    desktop.on('request', (request) => {
      if (request.url().endsWith('/assets/sfx/ite.wav')) iteRequested = true;
      const match = request.url().match(/\/assets\/bgm\/([^/?#]+)/);
      if (match) bgmRequested.add(match[1]);
    });
    desktop.on('pageerror', (error) => errors.push(`desktop pageerror: ${error.message}`));
    desktop.on('console', (message) => {
      if (message.type() === 'error') errors.push(`desktop console: ${message.text()}`);
    });
    await desktop.goto(baseUrl, { waitUntil: 'networkidle' });
    assert(await desktop.locator('.version').textContent() === 'VER. 0.10.1', 'desktop version is not v0.10.1');
    assert(await desktop.locator('#titleBgmVol').count() === 0 && await desktop.locator('#titleMuteBgm').count() === 0, 'BB-012: title exposes direct BGM controls');
    assert(await desktop.locator('#titleSettings').isVisible(), 'BB-012: title settings button is missing');
    const desktopStory = await desktop.locator('#storyText').evaluate((el) => ({
      duration: getComputedStyle(el).animationDuration,
      transform: getComputedStyle(el.parentElement).transform,
    }));
    assert(desktopStory.duration === '26s', `desktop crawl duration is ${desktopStory.duration}, expected 26s`);
    assert(desktopStory.transform !== 'none', 'desktop crawl has no perspective transform');
    await desktop.screenshot({ path: '/tmp/bb008-desktop-title-start.png', fullPage: false });
    await desktop.waitForTimeout(400);
    assert(await desktop.locator('#storyText').isVisible(), 'desktop story is not visible within 0.5 seconds');
    await desktop.locator('#storyWindow').screenshot({ path: '/tmp/bb008-desktop-story-0.4s.png' });
    assert((await desktop.locator('.story-tools button').allTextContents()).join('|') === '物語を非表示|物語を一時停止|最初から', 'BB-011: story controls are not ordered hide, pause, replay');
    await desktop.locator('#storyHide').click();
    assert(!(await desktop.locator('#storyWindow').isVisible()), 'BB-011: story window remained visible after hide');
    assert(await desktop.locator('#storyHide').textContent() === '物語を表示', 'BB-011: hide button did not become show button');
    await desktop.locator('#storyHide').click();
    assert(await desktop.locator('#storyWindow').isVisible(), 'BB-011: story window did not return after show');
    assert(await desktop.locator('#storyHide').textContent() === '物語を非表示', 'BB-011: show button did not return to hide label');
    const wideDesktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    wideDesktop.on('pageerror', (error) => errors.push(`wide desktop pageerror: ${error.message}`));
    await wideDesktop.goto(baseUrl, { waitUntil: 'networkidle' });
    const wideStory = await wideDesktop.locator('#storyText').evaluate((el) => ({
      duration: getComputedStyle(el).animationDuration,
      fontSize: Number.parseFloat(getComputedStyle(el).fontSize),
      transform: getComputedStyle(el.parentElement).transform,
    }));
    assert(wideStory.duration === '26s', `1440px crawl duration is ${wideStory.duration}, expected 26s`);
    assert(wideStory.fontSize >= 16, `1440px story text is too small: ${wideStory.fontSize}px`);
    assert(wideStory.transform !== 'none', '1440px crawl has no perspective transform');
    await wideDesktop.waitForTimeout(400);
    await wideDesktop.screenshot({ path: '/tmp/bb008-desktop-wide-story-0.4s.png', fullPage: false });
    await wideDesktop.close();
    await desktop.locator('#titleStart').click();
    await desktop.waitForTimeout(700);
    assert(await desktop.locator('#gameWrap').isVisible(), 'desktop game did not start');
    assert(await desktop.locator('#quickPause').isVisible(), 'desktop play toolbar is missing');
    const initial = await readGame(desktop, 'JSON.stringify({state, x:balls[0]?.x, y:balls[0]?.y, blocks:blocks.length})');
    await desktop.waitForTimeout(700);
    const moved = await readGame(desktop, 'JSON.stringify({state, x:balls[0]?.x, y:balls[0]?.y, blocks:blocks.length})');
    const initialState = JSON.parse(initial);
    const movedState = JSON.parse(moved);
    assert(initialState.state === 'play', `desktop state after GAME START: ${initialState.state}`);
    assert(initialState.x !== movedState.x || initialState.y !== movedState.y, 'ball did not move after GAME START');
    assert(movedState.blocks <= initialState.blocks, 'block count increased during play');
    assert(iteRequested, 'BB-009: いてっ voice asset was not requested during game startup');

    const bgmInitial = JSON.parse(await readGame(desktop, 'JSON.stringify({track:bgmTrack,volume:bgmVolume,muted:bgmMuted,sfx:sfxVolume})'));
    assert(bgmInitial.track === 'play', `BB-010: play BGM was not selected after GAME START: ${bgmInitial.track}`);
    assert(Math.abs(bgmInitial.volume - 0.15) < 0.001, `BB-010: initial BGM volume is ${bgmInitial.volume}, expected 0.15`);
    await desktop.locator('#quickPause').click();
    await desktop.locator('#openSettings').click();
    assert(await desktop.locator('#settings').isVisible(), 'BB-012: settings modal did not open from pause screen');
    await desktop.locator('#settingsBgmVol').fill('50');
    const settingsBgm = JSON.parse(await readGame(desktop, 'JSON.stringify({volume:bgmVolume,gain:bgmGain?.gain.value,stored:localStorage.getItem("babaa-bgm-volume")})'));
    assert(settingsBgm.volume === 0.5 && Math.abs(settingsBgm.gain - 0.5) < 0.001 && settingsBgm.stored === '50', `BB-012: BGM setting did not reach GainNode: ${JSON.stringify(settingsBgm)}`);
    await desktop.locator('#settingsMuteBgm').click();
    const settingsMuted = JSON.parse(await readGame(desktop, 'JSON.stringify({muted:bgmMuted,gain:bgmGain?.gain.value,sfx:sfxVolume})'));
    assert(settingsMuted.muted && settingsMuted.gain === 0 && settingsMuted.sfx === 0.65, `BB-012: BGM mute or SFX independence failed: ${JSON.stringify(settingsMuted)}`);
    await desktop.locator('#settingsMuteBgm').click();
    await desktop.locator('#settingsBgmVol').fill('15');
    await desktop.locator('#closeSettings').click();
    await desktop.locator('#quickPause').click();
    const independentVolume = JSON.parse(await readGame(desktop, `(() => {
      const beforeSfx=sfxVolume; bgmMuted=false; setBgmVolume(37); const gainBefore=bgmGain?.gain.value; toggleBgmMute(); const muted={volume:bgmVolume,muted:bgmMuted,gain:bgmGain?.gain.value,sfx:sfxVolume}; toggleBgmMute();
      return JSON.stringify({muted,gainBefore,sfxUnchanged:sfxVolume===beforeSfx,bgmStored:localStorage.getItem('babaa-bgm-volume')});
    })()`));
    assert(independentVolume.muted.volume === 0.37 && Math.abs(independentVolume.gainBefore - 0.37) < 0.001 && independentVolume.muted.muted && independentVolume.muted.gain === 0 && independentVolume.muted.sfx === 0.65 && independentVolume.sfxUnchanged, `BB-010/012: BGM GainNode volume or mute is not independent from SFX: ${JSON.stringify(independentVolume)}`);
    assert(independentVolume.bgmStored === '37', `BB-010: BGM volume setting was not persisted: ${JSON.stringify(independentVolume)}`);
    await readGame(desktop, "(() => { state='play'; switchBgm('ufo'); })()");
    await desktop.waitForTimeout(700);
    assert(await readGame(desktop, 'bgmTrack') === 'ufo', `BB-010: UFO BGM was not selected: ${await readGame(desktop, 'bgmTrack')}`);
    await readGame(desktop, "switchBgm('play');");
    await desktop.waitForTimeout(700);
    assert(await readGame(desktop, 'bgmTrack') === 'play', `BB-010: play BGM was not restored after UFO: ${await readGame(desktop, 'bgmTrack')}`);
    const bgmPaused = JSON.parse(await readGame(desktop, "(() => { pauseBgm(); return JSON.stringify({paused:bgmPaused,track:bgmTrack}); })()"));
    assert(bgmPaused.paused && bgmPaused.track === 'play', 'BB-010: BGM did not pause with the game');
    const bgmResumed = JSON.parse(await readGame(desktop, "(() => { resumeBgm(); return JSON.stringify({paused:bgmPaused,track:bgmTrack}); })()"));
    assert(!bgmResumed.paused && bgmResumed.track === 'play', 'BB-010: BGM did not resume from the same track');
    await readGame(desktop, "startClear();");
    await desktop.waitForTimeout(500);
    assert(await readGame(desktop, 'bgmTrack') === 'clear', 'BB-010: clear BGM was not selected');
    await readGame(desktop, "next();");
    await desktop.waitForTimeout(500);
    assert(await readGame(desktop, 'bgmTrack') === 'play', 'BB-010: next stage did not restore play BGM');
    await readGame(desktop, "end('ボール切れ！');");
    await desktop.waitForTimeout(500);
    assert(await readGame(desktop, "JSON.stringify({track:bgmTrack,audio:bgmAudio===null})") === '{"track":"","audio":true}', 'BB-010: game over did not stop BGM');
    await readGame(desktop, "showTitleScreen();");
    await desktop.waitForTimeout(500);
    assert(await readGame(desktop, 'bgmTrack') === 'title', 'BB-010: title BGM was not restored');
    assert(['battle-of-grandma.mp3','abduction-panic.mp3','grandma-saved.mp3','midnight-farm.mp3'].every((name) => bgmRequested.has(name)), `BB-010: missing BGM requests: ${[...bgmRequested].join(',')}`);

    const ballOut = await readGame(desktop, `(() => {
      state='play'; life=1; blocks=[{x:20,y:120,w:60,h:24,r:0}]; ufo=null; balls=[ball(320,H+30,0,100)]; update(.01); draw();
      return JSON.stringify({state,ending,life,sadLoaded:ART.sad.complete&&ART.sad.naturalWidth>0});
    })()`);
    const ballOutState = JSON.parse(ballOut);
    await desktop.screenshot({ path: '/tmp/bb009-ball-out-sad.png', fullPage: false });
    assert(ballOutState.state === 'over' && ballOutState.ending === 'empty', 'BB-009: ball-out game over did not enter the empty ending');
    assert(ballOutState.sadLoaded, 'BB-009: sad granny asset was not loaded');

    const bb006 = await readGame(desktop, `(() => {
      state='play'; hits=2; starTimer=0; hitInvuln=0;
      const testBall=ball(old.x,old.y,0,0); testBall.lock=0;
      ufo={x:old.x,y:110,hp:1,max:1,t:20,total:20};
      const during=hitrect(testBall,{x:old.x-17,y:old.y-27,w:34,h:54});
      ufo=null;
      const after=hitrect(testBall,{x:old.x-17,y:old.y-27,w:34,h:54});
      return JSON.stringify({during,after,hits});
    })()`);
    const bb006State = JSON.parse(bb006);
    assert(bb006State.during === false, 'BB-006: granny collision remained active during abduction');
    assert(bb006State.after === true, 'BB-006: granny collision did not return after UFO defeat');

    const bb006Recovery = await readGame(desktop, `(() => {
      state='play'; ufo=null; blocks=[{x:20,y:120,w:60,h:24,r:0}]; hits=2; cat=12;
      const catBall=ball(old.x,old.y,0,0); catBall.lock=0; balls=[catBall]; update(.01);
      const recovered=hits;
      ufo={x:old.x,y:110,hp:1,max:1,t:.01,total:20}; update(.02);
      return JSON.stringify({recovered,abductState:state});
    })()`);
    const bb006RecoveryState = JSON.parse(bb006Recovery);
    assert(bb006RecoveryState.recovered === 1, 'BB-006: cat recovery failed in normal collision');
    assert(bb006RecoveryState.abductState === 'abduct', 'BB-006: abduction timeout did not enter failure state');

    const bb007 = await readGame(desktop, `(() => {
      state='play'; ufo=null; hits=0; cat=0; hitInvuln=0; starTimer=0; speedTimer=0; shieldTimer=0; shieldUsed=false;
      blocks=[{x:20,y:120,w:60,h:24,r:0}];
      activatePower('star');
      const starNoHit=ball(old.x,old.y,0,0); starNoHit.lock=0; balls=[starNoHit]; update(.01); const starHits=hits;
      balls=[ball(320,300,100,-100)]; activatePower('speed'); const firstSpeed=Math.abs(balls[0].vx); activatePower('speed'); const secondSpeed=Math.abs(balls[0].vx);
      shieldTimer=15; shieldUsed=false; const shieldBall=ball(320,SHIELD_Y-8,0,100); balls=[shieldBall]; update(.01);
      const shieldState={used:shieldUsed,up:shieldBall.vy<0};
      starTimer=0; speedTimer=0; shieldTimer=0; shieldUsed=false; setSpeedPower(false);
      hits=0; hitInvuln=0; const firstHit=ball(old.x,old.y,0,0); firstHit.lock=0; balls=[firstHit]; update(.01); const afterFirst=hits;
      const secondHit=ball(old.x,old.y,0,0); secondHit.lock=0; balls=[secondHit]; update(.01); const afterSecond=hits;
      life=1; next(); const life2=life; life=2; next(); const life3=life; life=3; next(); const lifeCap=life;
      return JSON.stringify({starTimer,starHits,firstSpeed,secondSpeed,shieldState,afterFirst,afterSecond,life2,life3,lifeCap});
    })()`);
    const bb007State = JSON.parse(bb007);
    assert(bb007State.starHits === 0, 'BB-007: star did not prevent granny damage');
    assert(bb007State.firstSpeed > 0 && bb007State.secondSpeed === bb007State.firstSpeed, 'BB-007: speed power stacked on re-acquisition');
    assert(bb007State.shieldState.used && bb007State.shieldState.up, 'BB-007: shield did not reflect exactly one downward ball');
    assert(bb007State.afterFirst === 1 && bb007State.afterSecond === 1, 'BB-007: global post-hit invulnerability failed');
    assert(bb007State.life2 === 2 && bb007State.life3 === 3 && bb007State.lifeCap === 3, 'BB-007: stage life recovery failed');

    const bb008Visuals = await readGame(desktop, `(() => {
      state='play'; pad=320; pyPad=650; old={x:320,y:250,d:1}; balls=[ball(pad,630,0,0)]; items=[{x:pad,y:pyPad,pulse:0,type:'star',powerAssigned:true}]; starTimer=0; shieldTimer=0; shieldUsed=false; update(.016);
      return JSON.stringify({starCollected:starTimer>9,itemsAfterStar:items.length});
    })()`);
    const bb008VisualState = JSON.parse(bb008Visuals);
    assert(bb008VisualState.starCollected && bb008VisualState.itemsAfterStar === 0, 'BB-008: star was not collected through the item path');
    await desktop.waitForTimeout(120);
    const starPixelA = await readGame(desktop, '(() => { const p=g.getImageData(Math.round(old.x+33),Math.round(old.y-8),1,1).data; return JSON.stringify([...p]); })()');
    await desktop.screenshot({ path: '/tmp/bb008-star-rainbow-a.png' });
    await desktop.waitForTimeout(420);
    const starPixelB = await readGame(desktop, '(() => { const p=g.getImageData(Math.round(old.x+33),Math.round(old.y-8),1,1).data; return JSON.stringify([...p]); })()');
    await desktop.screenshot({ path: '/tmp/bb008-star-rainbow-b.png' });
    assert(starPixelA !== starPixelB, 'BB-008: star glow color did not change on Canvas');
    const shieldVisual = await readGame(desktop, `(() => {
      starTimer=0; shieldTimer=0; shieldUsed=false; items=[{x:pad,y:pyPad,pulse:0,type:'shield',powerAssigned:true}]; balls=[ball(pad,630,0,0)]; update(.016);
      return JSON.stringify({shieldCollected:shieldTimer>14,itemsAfterShield:items.length});
    })()`);
    const shieldVisualState = JSON.parse(shieldVisual);
    await desktop.waitForTimeout(80);
    const shieldPixel = JSON.parse(await readGame(desktop, '(() => { draw(); const p=g.getImageData(320,SHIELD_Y+5,1,1).data; return JSON.stringify([...p]); })()'));
    await desktop.screenshot({ path: '/tmp/bb008-shield-acquired.png' });
    assert(shieldVisualState.shieldCollected && shieldVisualState.itemsAfterShield === 0, 'BB-008: shield was not collected through the item path');
    assert(shieldPixel[2] > shieldPixel[0] && shieldPixel[2] > 90, 'BB-008: blue shield is not visibly rendered on Canvas');
    const shieldStillVisible = JSON.parse(await readGame(desktop, 'JSON.stringify({timer:shieldTimer,used:shieldUsed})'));
    assert(shieldStillVisible.timer > 14 && !shieldStillVisible.used, 'BB-008: shield was consumed immediately after acquisition');

    const bb011FallingStar = JSON.parse(await readGame(desktop, `(() => {
      state='play'; ufo=null; blocks=[{x:20,y:120,w:60,h:24,r:0}]; pad=320; pyPad=650; old={x:320,y:250,d:1}; balls=[ball(320,300,0,0)]; starTimer=0; speedTimer=0; shieldTimer=0; shieldUsed=false;
      items=[{x:pad,y:pyPad-85,pulse:0,type:'star',powerAssigned:true}]; let steps=0; while(items.length&&steps<12){update(.1);steps++} draw(); const p=g.getImageData(Math.round(old.x+33),Math.round(old.y-8),1,1).data;
      return JSON.stringify({steps,items:items.length,starTimer,starPixel:[...p]});
    })()`));
    await desktop.screenshot({ path: '/tmp/bb011-star-falling-collected.png' });
    assert(bb011FallingStar.items === 0 && bb011FallingStar.starTimer > 8, `BB-011: falling star was not collected at paddle boundary: ${JSON.stringify(bb011FallingStar)}`);
    assert(bb011FallingStar.starPixel.some((value, index) => index < 3 && value > 80), `BB-011: collected star glow was not visible on Canvas: ${JSON.stringify(bb011FallingStar.starPixel)}`);

    const bb011FallingShield = JSON.parse(await readGame(desktop, `(() => {
      state='play'; ufo=null; blocks=[{x:20,y:120,w:60,h:24,r:0}]; pad=320; pyPad=650; balls=[ball(320,300,0,0)]; starTimer=0; speedTimer=0; shieldTimer=0; shieldUsed=false;
      items=[{x:pad,y:pyPad-85,pulse:0,type:'shield',powerAssigned:true}]; let steps=0; while(items.length&&steps<12){update(.1);steps++} draw(); const p=g.getImageData(320,SHIELD_Y+5,1,1).data;
      return JSON.stringify({steps,items:items.length,shieldTimer,shieldUsed,shieldPixel:[...p]});
    })()`));
    await desktop.screenshot({ path: '/tmp/bb011-shield-falling-collected.png' });
    assert(bb011FallingShield.items === 0 && bb011FallingShield.shieldTimer > 14 && !bb011FallingShield.shieldUsed, `BB-011: falling shield collection or persistence failed: ${JSON.stringify(bb011FallingShield)}`);
    assert(bb011FallingShield.shieldPixel[2] > bb011FallingShield.shieldPixel[0] && bb011FallingShield.shieldPixel[2] > 90, `BB-011: collected shield was not visible on Canvas: ${JSON.stringify(bb011FallingShield.shieldPixel)}`);

    await readGame(desktop, "startNewGame(); state='play'; activatePower('star');");
    await desktop.locator('#quickPause').click();
    const pausedStar = Number(await readGame(desktop, 'starTimer'));
    await desktop.waitForTimeout(1100);
    const stillPausedStar = Number(await readGame(desktop, 'starTimer'));
    await desktop.locator('#quickPause').click();
    await desktop.waitForTimeout(1100);
    const runningStar = Number(await readGame(desktop, 'starTimer'));
    assert(Math.abs(pausedStar - stillPausedStar) < 0.15, 'BB-007: power timer advanced while paused');
    assert(runningStar < stillPausedStar, 'BB-007: power timer did not advance during play');
    const powerExpiry = JSON.parse(await readGame(desktop, `(() => {
      starTimer=.05; update(.1); const expired=starTimer;
      activatePower('star'); const reacquired=starTimer;
      return JSON.stringify({expired,reacquired});
    })()`));
    assert(powerExpiry.expired === 0 && powerExpiry.reacquired === 10, 'BB-007: power expiration/re-acquisition failed');
    const clearScenes = await readGame(desktop, `(() => {
      state='play'; blocks=[]; ufo=null; Math.random=()=>0.1; startClear();
      const first={type:clearType,state}; clearTime=4.69; return JSON.stringify(first);
    })()`);
    const clearA = JSON.parse(clearScenes);
    await desktop.waitForTimeout(180);
    const afterClearA = JSON.parse(await readGame(desktop, 'JSON.stringify({stage,state})'));
    const clearB = await readGame(desktop, `(() => {
      Math.random=()=>0.9; blocks=[]; ufo=null; startClear();
      const second={type:clearType,state}; clearTime=5.69; return JSON.stringify(second);
    })()`);
    const clearBState = JSON.parse(clearB);
    await desktop.waitForTimeout(180);
    const afterClearB = JSON.parse(await readGame(desktop, 'JSON.stringify({stage,state})'));
    assert(clearA.type === 0 && clearA.state === 'clearing', 'clear scene A did not start');
    assert(clearBState.type === 1 && clearBState.state === 'clearing', 'clear scene B did not start');
    assert(afterClearA.stage >= 2 && afterClearB.stage >= 3, 'clear scene did not transition to next stage');
    await desktop.close();

    const crawlPage = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
    crawlPage.on('pageerror', (error) => errors.push(`crawl pageerror: ${error.message}`));
    await crawlPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await crawlPage.waitForTimeout(25000);
    assert(!(await crawlPage.locator('#storyWindow').isVisible()), 'mobile story overlay did not disappear after the full crawl');
    await crawlPage.close();

    const mobile = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
    mobile.on('pageerror', (error) => errors.push(`mobile pageerror: ${error.message}`));
    mobile.on('console', (message) => {
      if (message.type() === 'error') errors.push(`mobile console: ${message.text()}`);
    });
    await mobile.goto(baseUrl, { waitUntil: 'networkidle' });
    const titleBox = await mobile.locator('#titleScreen').boundingBox();
    const mobileStory = await mobile.locator('#storyText').evaluate((el) => ({
      duration: getComputedStyle(el).animationDuration,
      transform: getComputedStyle(el.parentElement).transform,
      lineHeight: getComputedStyle(el).lineHeight,
    }));
    assert(titleBox.height <= 852, 'mobile title does not fit in one viewport');
    assert(mobileStory.duration === '24s', `mobile crawl duration is ${mobileStory.duration}, expected 24s`);
    assert(mobileStory.transform !== 'none', 'mobile crawl has no perspective transform');
    assert(await mobile.locator('#titleSettings').isVisible(), 'BB-012: mobile title settings button is missing');
    await mobile.locator('#titleSettings').click();
    assert(await mobile.locator('#settings').isVisible(), 'BB-012: mobile settings modal did not open');
    await mobile.locator('#closeSettings').click();
    await mobile.waitForTimeout(600);
    assert(await mobile.locator('#storyText').isVisible(), 'mobile story is not visible within 0.5 seconds');
    await mobile.locator('#storyHide').click();
    assert(!(await mobile.locator('#storyWindow').isVisible()) && await mobile.locator('#storyHide').textContent() === '物語を表示', 'BB-011: mobile story hide button failed');
    await mobile.locator('#storyHide').click();
    assert(await mobile.locator('#storyWindow').isVisible() && await mobile.locator('#storyHide').textContent() === '物語を非表示', 'BB-011: mobile story show button failed');
    await mobile.locator('#titleStart').click();
    await mobile.waitForTimeout(700);
    assert(await mobile.locator('#touchRail').isVisible(), 'mobile touch rail is missing after start');
    assert(await mobile.locator('.play-toolbar').isVisible(), 'mobile play toolbar is missing after start');
    await mobile.locator('#touchRail').click({ position: { x: 40, y: 10 } });
    const mobileState = await readGame(mobile, 'JSON.stringify({state, x:pad})');
    assert(JSON.parse(mobileState).state === 'play', 'mobile rail did not leave game in play state');
    await mobile.screenshot({ path: '/tmp/bb008-mobile-game.png', fullPage: false });

    if (errors.length) failures.push(...errors);
    if (failures.length) throw new Error(failures.join('\n'));
    console.log('HEADLESS_REGRESSION_OK');
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

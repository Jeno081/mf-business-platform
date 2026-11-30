const fs = require('fs');

(async () => {
  const target = await (await fetch('http://127.0.0.1:9223/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const request = pending.get(message.id); pending.delete(message.id);
      message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id; pending.set(requestId, { resolve, reject });
    ws.send(JSON.stringify({ id: requestId, method, params }));
    setTimeout(() => reject(new Error(`timeout ${method}`)), 30000);
  });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await send('Page.navigate', { url: 'https://mf-business-platform.vercel.app/' });
  await sleep(7000);
  console.log('home', await evaluate(`({cart:getComputedStyle(document.querySelector('.cart-btn')).display, carousel:!!document.querySelector('.featured-carousel'), grid:getComputedStyle(document.querySelector('.product-grid--desktop')).display, heroFirst:document.querySelector('.hero__stage').getBoundingClientRect().top < document.querySelector('.hero__copy').getBoundingClientRect().top})`));
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync('C:/Users/User/Documents/deepseek-harness/default-workspace/mf-business-platform/_shots_web/mobile-home-polished.png', Buffer.from(shot.data, 'base64'));

  await evaluate(`document.querySelector('.bottom-nav__plus').click()`);
  await sleep(500);
  console.log('plus', await evaluate(`({links:document.querySelectorAll('.mobile-plus__links a').length, topicButtons:[...document.querySelectorAll('.mobile-plus__links button')].map(b=>b.innerText)})`));
  await evaluate(`[...document.querySelectorAll('.mobile-plus__links button')].find(b=>b.innerText.includes('Livraison'))?.click()`);
  await sleep(2000);
  console.log('chat', await evaluate(`({panel:document.querySelector('.chat-panel')?.className, draft:document.querySelector('.chat-panel textarea')?.value, open:document.body.classList.contains('chat-is-open')})`));
  const shot2 = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync('C:/Users/User/Documents/deepseek-harness/default-workspace/mf-business-platform/_shots_web/mobile-chat-prefill.png', Buffer.from(shot2.data, 'base64'));
  ws.close();
  await fetch('http://127.0.0.1:9223/json/close/' + target.id).catch(() => {});
})();

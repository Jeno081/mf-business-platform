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
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
      const nativeMatchMedia = window.matchMedia.bind(window);
      window.matchMedia = (query) => {
        if (query.includes('display-mode: standalone')) {
          return { matches: true, media: query, onchange: null, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){}, dispatchEvent(){ return false; } };
        }
        return nativeMatchMedia(query);
      };
      try {
        Object.defineProperty(Notification, 'permission', { get: () => 'default', configurable: true });
      } catch {}
    `,
  });
  await send('Page.navigate', { url: 'https://mf-business-platform.vercel.app/' });
  await sleep(5000);
  await evaluate(`localStorage.removeItem('mf_notification_prompt_seen')`);
  await send('Page.reload', { ignoreCache: true });
  await sleep(5000);
  console.log('notif', await evaluate(`({permission:Notification.permission, modal:!!document.querySelector('.notif-prompt'), standalone:matchMedia('(display-mode: standalone)').matches})`));
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync('C:/Users/User/Documents/deepseek-harness/default-workspace/mf-business-platform/_shots_web/mobile-notification-prompt.png', Buffer.from(shot.data, 'base64'));
  ws.close();
  await fetch('http://127.0.0.1:9223/json/close/' + target.id).catch(() => {});
})();

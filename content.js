(() => {
  if (window.__scriptHelperInjected) return;
  window.__scriptHelperInjected = true;

  const host = document.createElement('div');
  host.id = 'script-helper-extension-root';
  host.style.cssText = 'all:initial;position:fixed;inset:auto 18px 18px auto;z-index:2147483647;';
  const shadow = host.attachShadow({ mode: 'closed' });

  const style = document.createElement('style');
  style.textContent = `
    .launcher {
      width:54px;height:54px;border:0;border-radius:17px;cursor:pointer;
      display:grid;place-items:center;background:#aab5ff;color:#101321;
      box-shadow:0 8px 30px #0006;font:700 22px system-ui;
    }
    .launcher:hover{filter:brightness(1.08);transform:translateY(-1px)}
    .panel {
      position:fixed;right:18px;bottom:84px;width:440px;height:min(760px,calc(100vh - 112px));
      min-width:320px;min-height:360px;background:#0b0d12;border:1px solid #343d50;
      border-radius:18px;overflow:hidden;box-shadow:0 24px 80px #0009;display:none;
    }
    .panel.open{display:block}
    .bar{height:42px;display:flex;align-items:center;justify-content:space-between;
      padding:0 12px;background:#151a24;color:#edf1f8;font:12px system-ui;
      border-bottom:1px solid #262d3a}
    .close{border:0;background:transparent;color:#edf1f8;font-size:20px;cursor:pointer;padding:2px 8px}
    iframe{width:100%;height:calc(100% - 42px);border:0;background:#0b0d12;display:block}
    @media(max-width:520px){.panel{right:8px;bottom:72px;width:calc(100vw - 16px);height:calc(100vh - 90px);min-width:0}}
  `;

  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = '<div class="bar"><span>Script Helper</span><button class="close" type="button" aria-label="Закрыть">×</button></div>';

  const frame = document.createElement('iframe');
  frame.title = 'Script Helper';
  frame.src = chrome.runtime.getURL('script-helper.html?embed=1');
  frame.setAttribute('allow', 'clipboard-read; clipboard-write');
  panel.appendChild(frame);

  const launcher = document.createElement('button');
  launcher.className = 'launcher';
  launcher.type = 'button';
  launcher.title = 'Открыть Script Helper';
  launcher.setAttribute('aria-label', 'Открыть Script Helper');
  launcher.textContent = '✦';

  const toggle = () => panel.classList.toggle('open');
  launcher.addEventListener('click', toggle);
  panel.querySelector('.close').addEventListener('click', () => panel.classList.remove('open'));
  shadow.append(style, panel, launcher);
  (document.documentElement || document.body).appendChild(host);
})();
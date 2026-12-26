(() => {
  if (window.__scriptHelperInjected) return;
  window.__scriptHelperInjected = true;

  const host = document.createElement('div');
  host.id = 'script-helper-extension-root';
  host.style.cssText = 'all:initial;position:fixed;right:18px;bottom:18px;z-index:2147483647;';
  const shadow = host.attachShadow({ mode: 'closed' });

  const style = document.createElement('style');
  style.textContent = `
    .launcher {
      width:54px;height:54px;border:0;border-radius:17px;cursor:grab;
      display:grid;place-items:center;background:#aab5ff;color:#101321;
      box-shadow:0 8px 30px #0006;font:700 22px system-ui;
      touch-action:none;user-select:none;will-change:transform;
    }
    .launcher:active{cursor:grabbing}
  `;

  const launcher = document.createElement('button');
  launcher.className = 'launcher';
  launcher.type = 'button';
  launcher.title = 'Открыть Script Helper в отдельном окне';
  launcher.setAttribute('aria-label', 'Открыть Script Helper');
  launcher.textContent = '✦';

  async function openHelperPiP() {
    if (!('documentPictureInPicture' in window)) {
      window.open(chrome.runtime.getURL('script-helper.html?embed=1'), 'script-helper', 'width=440,height=760');
      return;
    }
    try {
      const current = window.documentPictureInPicture.window;
      if (current && !current.closed) {
        current.focus();
        return;
      }
      const pip = await window.documentPictureInPicture.requestWindow({ width: 440, height: 760 });
      const frame = pip.document.createElement('iframe');
      frame.src = chrome.runtime.getURL('script-helper.html?embed=1');
      frame.title = 'Script Helper';
      frame.allow = 'clipboard-read; clipboard-write';
      frame.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;border:0;background:#0b0d12';
      pip.document.documentElement.style.cssText = 'width:100%;height:100%;overflow:hidden';
      pip.document.body.style.cssText = 'margin:0;width:100%;height:100%;overflow:hidden;background:#0b0d12';
      pip.document.body.appendChild(frame);
    } catch (error) {
      console.error('Script Helper PiP error:', error);
    }
  }

  let drag = null, suppressClick = false;
  launcher.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const transform = getComputedStyle(launcher).transform;
    const matrix = transform === 'none' ? null : new DOMMatrixReadOnly(transform);
    drag = { x:e.clientX, y:e.clientY, tx:matrix?.m41 || 0, ty:matrix?.m42 || 0, moved:false };
    launcher.setPointerCapture(e.pointerId);
  });
  launcher.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<3) return;
    drag.moved=true;
    launcher.style.transform='translate3d('+(drag.tx+dx)+'px,'+(drag.ty+dy)+'px,0)';
  });
  const finishDrag = () => {
    if (!drag) return;
    if (drag.moved) suppressClick=true;
    drag=null;
  };
  launcher.addEventListener('pointerup', finishDrag);
  launcher.addEventListener('pointercancel', finishDrag);
  launcher.addEventListener('click', e => {
    if (suppressClick) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick=false;
      return;
    }
    openHelperPiP();
  });

  shadow.append(style, launcher);
  (document.documentElement || document.body).appendChild(host);
})();
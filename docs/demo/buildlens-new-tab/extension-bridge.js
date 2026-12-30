// Only the extension's new tab has authority to start a session.
(() => {
  if(location.protocol !== 'chrome-extension:' || !globalThis.chrome?.runtime?.id || self !== top) return;
  const db = chrome.storage.local;
  window.addEventListener('buildlens-focus', event => {
    const {until, title, shield} = event.detail || {};
    const left = until-Date.now();
    const expires = shield===true && Number.isSafeInteger(until) && left>0 && left<=86400000 ? until : 0;
    try {
      if (expires) localStorage.setItem('bl.guard.note',JSON.stringify({until:expires,title:String(title||'').slice(0,180)}));
      else localStorage.removeItem('bl.guard.note');
    } catch { /* The page works without a task title. */ }
    // The injected gate can see only numeric timestamps, never the task or history.
    db.set({ blGuardUntil:expires }).catch(() => {
      console.warn('BuildLens 未能更新浏览提醒。请在扩展管理页检查权限，或暂时关闭扩展。');
    });
  });
})();

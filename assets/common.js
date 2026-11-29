/* 全ページ共通パーツ（ヘッダー／ハンバーガーメニュー／フッター）
   このファイル1つを編集すれば、全ページの共通要素が一斉に変わる。
   各ページ側は <site-header></site-header> と <site-footer></site-footer> を置くだけ。
   ハンバーガーボタンとドロワーはデジタル庁デザインシステム（DADS）の
   hamburger-menu-button / drawer コンポーネントのクラスと構造をそのまま使う。 */

const SITE_NAME = 'ツール詰め合わせ';

/* メインナビ: トップ＋ツール一覧（ツールはここに追加していく） */
const NAV_MAIN = [
  { href: '/', label: 'トップ' },
  { href: '/image-compress', label: '画像圧縮' },
  { href: '/audio-editor', label: '音声加工' },
];
/* サブナビ: サイト情報系（ドロワーでは下部に寄せる） */
const NAV_SUB = [
  { href: '/about', label: '利用規約' },
  { href: '/privacy', label: '個人情報保護指針' },
];
const NAV_ITEMS = [...NAV_MAIN, ...NAV_SUB];

const ICON_MENU =
  '<svg class="dads-hamburger-menu-button__icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18V16H21V18H3ZM3 13V11H21V13H3ZM3 8V6H21V8H3Z" fill="currentcolor"/></svg>';
const ICON_CLOSE =
  '<svg class="dads-hamburger-menu-button__icon" width="24" height="24" viewBox="0 0 120 120" aria-hidden="true"><path d="M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z" fill="currentcolor"/></svg>';

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const current = location.pathname;
    const renderLinks = (items) =>
      items
        .map((item) => {
          const isCurrent =
            item.href === current || (item.href === '/' && current === '/index.html');
          return `<li><a href="${item.href}"${isCurrent ? ' aria-current="page"' : ''}>${item.label}</a></li>`;
        })
        .join('');
    const links = renderLinks(NAV_MAIN);
    const subLinks = renderLinks(NAV_SUB);
    this.innerHTML = `
<header class="site-header">
  <p class="site-header__title"><a href="/">${SITE_NAME}</a></p>
  <button class="dads-hamburger-menu-button" type="button" data-menu-open aria-haspopup="dialog" aria-controls="site-drawer">
    ${ICON_MENU}
    メニュー
  </button>
</header>
<dialog id="site-drawer" class="dads-drawer" data-placement="right" aria-labelledby="site-drawer-heading">
  <h2 id="site-drawer-heading" class="site-visually-hidden">メニュー</h2>
  <div class="dads-drawer__header">
    <button class="dads-hamburger-menu-button" type="button" data-menu-close>
      ${ICON_CLOSE}
      閉じる
    </button>
  </div>
  <div class="dads-drawer__body">
    <div class="site-drawer-inner">
      <nav aria-label="サイト内メニュー">
        <ul class="site-drawer-nav">${links}</ul>
      </nav>
      <nav class="site-drawer-sub" aria-label="サイト情報メニュー">
        <ul class="site-drawer-nav site-drawer-nav--sub">${subLinks}</ul>
      </nav>
    </div>
  </div>
</dialog>`;

    this._drawer = this.querySelector('#site-drawer');
    this._onOpen = () => this._drawer.showModal();
    this._closeAnimated = () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this._drawer.close();
        return;
      }
      this._drawer.classList.add('is-closing');
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        this._drawer.classList.remove('is-closing');
        if (this._drawer.open) this._drawer.close();
      };
      this._drawer.addEventListener('animationend', finish, { once: true });
      setTimeout(finish, 400);
    };
    this._onClose = () => this._closeAnimated();
    this._onBackdrop = (event) => {
      if (event.target === this._drawer) this._closeAnimated();
    };
    this._onCancel = (event) => {
      event.preventDefault();
      this._closeAnimated();
    };
    this.querySelector('[data-menu-open]').addEventListener('click', this._onOpen);
    this.querySelector('[data-menu-close]').addEventListener('click', this._onClose);
    this._drawer.addEventListener('click', this._onBackdrop);
    this._drawer.addEventListener('cancel', this._onCancel);
  }

  disconnectedCallback() {
    this.querySelector('[data-menu-open]')?.removeEventListener('click', this._onOpen);
    this.querySelector('[data-menu-close]')?.removeEventListener('click', this._onClose);
    this._drawer?.removeEventListener('click', this._onBackdrop);
    this._drawer?.removeEventListener('cancel', this._onCancel);
  }
}

class SiteFooter extends HTMLElement {
  connectedCallback() {
    const fCurrent = location.pathname;
    const links = NAV_SUB.map(
      (item) => `<li><a href="${item.href}"${item.href === fCurrent || (item.href === '/' && fCurrent === '/index.html') ? ' aria-current="page"' : ''}>${item.label}</a></li>`,
    ).join('');
    this.innerHTML = `
<footer class="site-footer">
  <nav aria-label="フッターメニュー">
    <ul>${links}</ul>
  </nav>
  <p class="site-footer__note">このサイトのツールはブラウザの中で処理が完結します。選択したファイルがサーバーへ送信されることはありません。</p>
  <p class="site-footer__copy">&copy; ${new Date().getFullYear()} ${SITE_NAME}</p>
</footer>`;
  }
}

customElements.define('site-header', SiteHeader);
customElements.define('site-footer', SiteFooter);

// ===== 共通部品: 処理中プログレス =====
// 使い方: ToolProgress.show('処理中…'); ToolProgress.set(0.5); ToolProgress.hide();
// set(null) で不確定（スピナー）表示。
const ToolProgress = (() => {
  let el = null, barEl = null, labelEl = null;
  function ensure() {
    if (el) return;
    el = document.createElement('div');
    el.className = 'tool-progress';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.hidden = true;
    el.innerHTML = '<div class="tool-progress__box">' +
      '<div class="tool-progress__spinner" aria-hidden="true"></div>' +
      '<p class="tool-progress__label"></p>' +
      '<div class="tool-progress__track"><div class="tool-progress__bar"></div></div>' +
      '</div>';
    document.body.appendChild(el);
    barEl = el.querySelector('.tool-progress__bar');
    labelEl = el.querySelector('.tool-progress__label');
  }
  return {
    show(label) { ensure(); labelEl.textContent = label || '処理中…'; el.hidden = false; document.querySelectorAll('body > *:not(.tool-progress):not(script)').forEach(n => { n.inert = true; }); },
    set(ratio) {
      ensure();
      if (ratio === null || ratio === undefined) { el.classList.add('is-indeterminate'); barEl.style.width = ''; }
      else { el.classList.remove('is-indeterminate'); barEl.style.width = Math.round(Math.max(0, Math.min(1, ratio)) * 100) + '%'; }
    },
    hide() { if (el) el.hidden = true; document.querySelectorAll('body > *[inert]').forEach(n => { n.inert = false; }); }
  };
})();
window.ToolProgress = ToolProgress;

// ===== 共通部品: フィードバック（上手く動いた／動かなかった） =====
// 使い方: ツールページに <tool-feedback></tool-feedback> を置くだけ（data-tool 属性で識別子を上書き可）。
// ツール側でエラーが起きたら window.reportToolError('内容') を呼ぶと、「動かなかった」送信時に添付される。
let lastToolError = '';
window.reportToolError = (msg) => { lastToolError = String(msg || '').slice(0, 200); };

class ToolFeedback extends HTMLElement {
  connectedCallback() {
    const tool = this.getAttribute('data-tool') || location.pathname.replace(/^\/|\/$/g, '') || 'index';
    const key = 'tool-fb:' + tool;
    this.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'tool-feedback';
    if (localStorage.getItem(key)) {
      wrap.innerHTML = '<p class="tool-feedback__thanks">フィードバックありがとうございました。</p>';
      this.appendChild(wrap);
      return;
    }
    const q = document.createElement('p');
    q.className = 'tool-feedback__q';
    q.textContent = 'このツールは上手く動きましたか？';
    const btns = document.createElement('div');
    btns.className = 'tool-feedback__btns';
    const mk = (label, result, cls) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dads-button';
      b.dataset.size = 'md';
      b.dataset.type = cls;
      b.textContent = label;
      b.addEventListener('click', async () => {
        btns.querySelectorAll('button').forEach(x => x.disabled = true);
        try {
          await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tool, result, detail: result === 'ng' ? lastToolError : '' }),
            keepalive: true
          });
        } catch (e) { /* 送信に失敗しても利用者の操作は妨げない */ }
        localStorage.setItem(key, result);
        wrap.innerHTML = '<p class="tool-feedback__thanks">フィードバックありがとうございました。</p>';
      });
      return b;
    };
    btns.appendChild(mk('上手く動いた', 'ok', 'solid-fill'));
    btns.appendChild(mk('動かなかった', 'ng', 'outline'));
    wrap.appendChild(q);
    wrap.appendChild(btns);
    this.appendChild(wrap);
  }
}
customElements.define('tool-feedback', ToolFeedback);

/* 全ページ共通パーツ（ヘッダー／ハンバーガーメニュー／フッター）
   このファイル1つを編集すれば、全ページの共通要素が一斉に変わる。
   各ページ側は <site-header></site-header> と <site-footer></site-footer> を置くだけ。
   ハンバーガーボタンとドロワーはデジタル庁デザインシステム（DADS）の
   hamburger-menu-button / drawer コンポーネントのクラスと構造をそのまま使う。 */

const SITE_NAME = 'ツール詰め合わせ';

/* メインナビ: トップ＋ツール一覧（ツールはここに追加していく） */
const NAV_MAIN = [
  { href: '/', label: 'トップ' },
];
/* サブナビ: サイト情報系（ドロワーでは下部に寄せる） */
const NAV_SUB = [
  { href: '/about', label: 'このサイトについて' },
  { href: '/privacy', label: 'プライバシーポリシー' },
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
      this._drawer.addEventListener(
        'animationend',
        () => {
          this._drawer.classList.remove('is-closing');
          this._drawer.close();
        },
        { once: true },
      );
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
    const links = NAV_ITEMS.map(
      (item) => `<li><a href="${item.href}">${item.label}</a></li>`,
    ).join('');
    this.innerHTML = `
<footer class="site-footer">
  <nav aria-label="フッターメニュー">
    <ul>${links}</ul>
  </nav>
  <p class="site-footer__note">このサイトのツールはブラウザの中で処理が完結します。アップロードしたファイルがサーバーに送られることはありません。</p>
  <p class="site-footer__copy">&copy; ${new Date().getFullYear()} ${SITE_NAME}</p>
</footer>`;
  }
}

customElements.define('site-header', SiteHeader);
customElements.define('site-footer', SiteFooter);

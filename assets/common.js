/* 全ページ共通パーツ（ヘッダー／メニュー／フッター）
   このファイル1つを編集すれば、全ページの共通要素が一斉に変わる。
   各ページ側は <site-header></site-header> と <site-footer></site-footer> を置くだけ。 */

const SITE_NAME = 'ツール詰め合わせ';

const NAV_ITEMS = [
  { href: '/', label: 'トップ' },
  { href: '/about.html', label: 'このサイトについて' },
  { href: '/privacy.html', label: 'プライバシーポリシー' },
];

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const current = location.pathname;
    const links = NAV_ITEMS.map((item) => {
      const isCurrent =
        item.href === current || (item.href === '/' && current === '/index.html');
      return `<li><a href="${item.href}"${isCurrent ? ' aria-current="page"' : ''}>${item.label}</a></li>`;
    }).join('');
    this.innerHTML = `
<header class="site-header">
  <p class="site-header__title"><a href="/">${SITE_NAME}</a></p>
  <nav class="site-header__nav" aria-label="サイト内メニュー">
    <ul>${links}</ul>
  </nav>
</header>`;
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

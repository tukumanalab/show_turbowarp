// Scratch の作品ページに TurboWarp で開くリンクを表示する。
// Scratch は React の SPA なので、ページ遷移（URL 変化）を監視して都度差し込む。

const BUTTON_ID = "show-turbowarp-link";

// URL から作品 ID を取り出す。例: /projects/123456789/ -> "123456789"
function getProjectId() {
  const match = location.pathname.match(/\/projects\/(\d+)/);
  return match ? match[1] : null;
}

// TurboWarp のリンク要素を生成する。
function createLink(projectId) {
  const link = document.createElement("a");
  link.id = BUTTON_ID;
  link.className = "show-turbowarp-button";
  link.href = `https://turbowarp.org/${projectId}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.title = "この作品を TurboWarp で開く";
  link.textContent = "⚡ TurboWarp で開く";
  return link;
}

// リンクを実際に DOM へ置く。優先順位:
//   1. 「リミックス」ボタン (.remix-button) の左隣
//   2. 作品タイトルの隣
//   3. 画面右上の固定表示
// 監視ループとの競合を避けるため、DOM 変更中は observer を一時停止する。
function placeLink(link) {
  if (observer) observer.disconnect();

  const remixButton = document.querySelector(".remix-button");
  if (remixButton && remixButton.parentElement) {
    link.classList.remove("floating");
    link.classList.add("inline");
    remixButton.parentElement.insertBefore(link, remixButton);
  } else {
    const titleEl = document.querySelector(".project-title, [class*='project-title']");
    if (titleEl && titleEl.parentElement) {
      link.classList.remove("floating");
      link.classList.add("inline");
      titleEl.parentElement.appendChild(link);
    } else {
      link.classList.add("floating");
      document.body.appendChild(link);
    }
  }

  if (observer) observer.observe(document.body, { childList: true, subtree: true });
}

// リンクを差し込む。既にあれば href を更新し、必要なら左隣へ並べ直す。
function insertLink() {
  const projectId = getProjectId();

  // 作品ページ以外（一覧やエディタ等）では削除する。
  if (!projectId) {
    document.getElementById(BUTTON_ID)?.remove();
    return;
  }

  const remixButton = document.querySelector(".remix-button");
  const existing = document.getElementById(BUTTON_ID);
  if (existing) {
    existing.href = `https://turbowarp.org/${projectId}`;
    // リミックスボタンが後から現れて、まだ左隣に並んでいなければ並べ直す。
    if (remixButton && remixButton.previousElementSibling !== existing) {
      placeLink(existing);
    }
    return;
  }

  placeLink(createLink(projectId));
}

// SPA 内の URL 変化を検知する。
let lastUrl = location.href;
function onPossibleNavigation() {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
  }
  insertLink();
}

// pushState / replaceState をフックして遷移を捕捉する。
for (const method of ["pushState", "replaceState"]) {
  const original = history[method];
  history[method] = function (...args) {
    const result = original.apply(this, args);
    window.dispatchEvent(new Event("tw-locationchange"));
    return result;
  };
}
window.addEventListener("tw-locationchange", onPossibleNavigation);
window.addEventListener("popstate", onPossibleNavigation);

// DOM の再描画（リミックスボタンが後から差し込まれる等）にも追従する。
const observer = new MutationObserver(() => {
  if (!getProjectId()) return;
  const link = document.getElementById(BUTTON_ID);
  const remixButton = document.querySelector(".remix-button");
  // ボタンが無い、またはリミックスボタンの左隣に並んでいない場合だけ挿し直す。
  // 並んでいれば何もしないので、無限ループにはならない。
  if (!link || (remixButton && remixButton.previousElementSibling !== link)) {
    insertLink();
  }
});
observer.observe(document.body, { childList: true, subtree: true });

insertLink();

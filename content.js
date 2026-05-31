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

// リンクを差し込む。既にあれば ID だけ更新する。
function insertLink() {
  const projectId = getProjectId();

  // 作品ページ以外（一覧やエディタ等）では削除する。
  if (!projectId) {
    document.getElementById(BUTTON_ID)?.remove();
    return;
  }

  const existing = document.getElementById(BUTTON_ID);
  if (existing) {
    existing.href = `https://turbowarp.org/${projectId}`;
    return;
  }

  const link = createLink(projectId);

  // 作品タイトルの近くに置けるなら置く。なければ固定表示にフォールバック。
  const titleEl = document.querySelector(".project-title, [class*='project-title']");
  if (titleEl && titleEl.parentElement) {
    link.classList.add("inline");
    titleEl.parentElement.appendChild(link);
  } else {
    link.classList.add("floating");
    document.body.appendChild(link);
  }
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

// DOM の再描画（タイトルが後から差し込まれる等）にも追従する。
const observer = new MutationObserver(() => {
  if (getProjectId() && !document.getElementById(BUTTON_ID)) {
    insertLink();
  }
});
observer.observe(document.body, { childList: true, subtree: true });

insertLink();

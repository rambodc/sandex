export function navigate(to: string) {
  const url = new URL(to, location.origin);
  if (url.origin !== location.origin) return;
  history.pushState({}, "", url.pathname + url.search + url.hash);
  dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "instant" });
}

export function currentPath() {
  return location.pathname.replace(/\/+$/, "") || "/";
}

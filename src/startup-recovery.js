// Keep this module independent. If a static import fails, bootstrap never runs
// and cannot display its own retry action.
const entry = document.querySelector("script[data-bootstrap]");
const recovery = document.querySelector(".app-splash__recovery");
const retry = recovery.querySelector("button");
const reload = () => location.reload();
function offerReload() {
  clearTimeout(timeout);
  recovery.hidden = false;
  retry.onclick = reload;
  retry.focus();
}
const timeout = setTimeout(offerReload, 20000);
entry.addEventListener("error", offerReload, { once:true });
entry.addEventListener("load", () => {
  clearTimeout(timeout);
  if (document.body.dataset.startup === "") return offerReload();
  if (retry.onclick === reload) {
    retry.onclick = null;
    recovery.hidden = true;
  }
}, { once:true });

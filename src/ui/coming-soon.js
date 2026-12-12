/** Non-blocking feedback keeps the current page and lesson intact. */
export function mountComingSoonToast(element) {
  let timer;
  function hide() {
    clearTimeout(timer);
    element.hidden = true;
  }
  return {
    show(message = "قريبًا") {
      clearTimeout(timer);
      element.textContent = message;
      element.hidden = false;
      timer = setTimeout(hide, message.length > 20 ? 6000 : 2500);
    },
  };
}

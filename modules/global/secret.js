import { secretResponse } from "./secret-response";
export function createKeySequenceListener(sequence) {
  let currentIndex = 0;
  document.addEventListener("keydown", (event) => {
    const activeElement = document.activeElement;
    const isTyping =
      activeElement.tagName === "INPUT" ||
      activeElement.tagName === "TEXTAREA" ||
      activeElement.isContentEditable;

    if (isTyping) return;

    if (event.key === sequence[currentIndex]) {
      currentIndex++;
      if (currentIndex === sequence.length) {
        console.log("%c" + `You find the secret`, "color: red; -webkit-text-stroke: 1px #FFF; font-size: 32px; font-weight: bold;");
        console.log(secretResponse);
        console.log("%c" + `by https://github.com/godslamb/`, "color: red; font-size: 32px; font-weight: bold;");
        currentIndex = 0;
      }
    } else {
      currentIndex = 0;
    }
  });
}

import { WebuntisTimetableCard } from "./card/timetable-card";
import { WebuntisTimetableCardEditor } from "./card/editor";

if (!customElements.get("webuntis-timetable-card-editor")) {
  customElements.define("webuntis-timetable-card-editor", WebuntisTimetableCardEditor);
}

if (!customElements.get("webuntis-timetable-card")) {
  customElements.define("webuntis-timetable-card", WebuntisTimetableCard);
}

interface CustomCardInfo {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
}

declare global {
  interface Window {
    customCards?: CustomCardInfo[];
  }
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "webuntis-timetable-card")) {
  window.customCards.push({
    type: "webuntis-timetable-card",
    name: "WebUntis Timetable Card",
    description: "Stundenplan für mehrere Kinder",
  });
}

export { WebuntisTimetableCard, WebuntisTimetableCardEditor };

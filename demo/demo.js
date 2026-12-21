// Fiktive Demo-Daten für die WebUntis Timetable Card.
// Simuliert die Home-Assistant-WebSocket-Verbindung, damit die Karte ohne
// echte WebUntis-Integration im Browser betrachtet werden kann.
const data = await fetch("./timetable.json").then((response) => response.json());
const byDevice = new Map(data.children.map((child) => [child.deviceId, child]));

const card = document.getElementById("demo-card");
card.setConfig({
  type: "custom:webuntis-timetable-card",
  title: "Familien-Stundenplan",
  children: data.children.map((child) => ({
    name: child.name,
    device_id: child.deviceId,
    avatar: child.avatar,
    accent: child.accent,
    messages_entity: child.messagesEntity,
  })),
});

// Minimales Abbild von `hass`, das nur die von der Karte genutzten Felder
// bereitstellt: Verbindung, Zeitzone und `sendMessagePromise` für Dienstaufrufe.
card.hass = {
  connected: true,
  config: { time_zone: "Europe/Berlin" },
  connection: {
    async sendMessagePromise(message) {
      if (message.domain === "webuntis") {
        const child = byDevice.get(message.service_data.device_id);
        return { response: child.timetable };
      }
      if (message.domain === "calendar") {
        return { [message.target.entity_id]: { events: [] } };
      }
      throw new Error(`Unerwarteter Dienst: ${message.domain}.${message.service}`);
    },
  },
};

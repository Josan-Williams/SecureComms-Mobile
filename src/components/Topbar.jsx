// components/Topbar.jsx

import { useState, useEffect } from "react";

const PANEL_TITLES = {
  chat:      "💬 Chat Rooms",
  broadcast: "📢 Announcements",
  alerts:    "🚨 Emergency Alerts",
  dms:       "✉️ Direct Messages",
  directory: "👥 Directory",
  settings:  "⚙️ Settings",
};

export default function Topbar({ activePanel }) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="topbar">
      <div className="topbar-title">{PANEL_TITLES[activePanel] ?? "UTech SecureComm"}</div>
      <div className="enc-top">🔒 E2E Encrypted</div>
      <div className="clock">{time}</div>
    </div>
  );
}

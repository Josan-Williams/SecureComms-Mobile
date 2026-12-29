// components/Sidebar.jsx
import { useUser } from "../contexts/UserContext";

function initials(name) {
  return String(name || "").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

const ROLE_COLORS = { admin: "#7c3aed", lecturer: "#d97706", student: "#059669" };
const ROLE_LABELS = { admin: "Administrator", lecturer: "Lecturer", student: "Student" };

const NAV_SECTIONS = [
  {
    label: "Broadcasts",
    items: [
      { key: "alerts",    icon: "🚨", label: "Emergency Alerts" },
      { key: "broadcast", icon: "📢", label: "Announcements"    },
    ],
  },
  {
    label: "Messaging",
    items: [
      { key: "chat",      icon: "💬", label: "Chat Rooms"       },
      { key: "dms",       icon: "✉️",  label: "Direct Messages"  },
    ],
  },
  {
    label: "Community",
    items: [
      { key: "directory", icon: "👥", label: "Directory"        },
    ],
  },
];

export default function Sidebar({ activePanel, setActivePanel, onSignOut }) {
  const { currentUser } = useUser();
  const color = ROLE_COLORS[currentUser?.role] ?? "#1340a8";

  return (
    <div className="sidebar">

      {/* ── Brand header ─────────────────────────────────── */}
      <div className="sb-top">
        {/* UTech coat of arms — saved locally in /public/utech-logo.png */}
        <div className="sb-logo">
          <img
            src="/utech-logo.png"
            alt="UTech"
            style={{
              width:     "100%",
              height:    "100%",
              objectFit: "cover",
            }}
          />
        </div>
        <div>
          <div className="sb-brand">SecureComm</div>
          <div className="sb-tag">UTech, Jamaica</div>
        </div>
      </div>

      {/* ── Logged-in user pill ───────────────────────────── */}
      <div className="user-pill">
        <div className="u-av" style={{ background: color }}>
          {initials(currentUser?.name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="u-name">{currentUser?.name}</div>
          <div className="u-role">{ROLE_LABELS[currentUser?.role] ?? currentUser?.role}</div>
        </div>
        <div className="u-dot" />
      </div>

      {/* ── Navigation ───────────────────────────────────── */}
      <div className="sb-nav">
        {NAV_SECTIONS.map(section => (
          <div key={section.label}>
            <div className="nl">{section.label}</div>
            {section.items.map(item => (
              <div
                key={item.key}
                className={`ni${activePanel === item.key ? " active" : ""}`}
                onClick={() => setActivePanel(item.key)}
              >
                <span className="ni-icon">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* ── Footer ───────────────────────────────────────── */}
      <div className="sb-foot">
        <div
          className={`ni${activePanel === "settings" ? " active" : ""}`}
          onClick={() => setActivePanel("settings")}
        >
          <span className="ni-icon">⚙️</span> Settings
        </div>
        <div className="ni" onClick={onSignOut}>
          <span className="ni-icon">🚪</span> Sign Out
        </div>
      </div>

    </div>
  );
}

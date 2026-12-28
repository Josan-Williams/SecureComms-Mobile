// components/MobileNav.jsx
// The fixed bottom navigation bar shown on mobile only.
// The CSS already defines .mob-nav and .mn-item — this just renders them.
// Hidden on desktop via: @media(min-width:769px){.mob-nav{display:none!important;}}

import { useUser } from "../contexts/UserContext";

const NAV_ITEMS = [
  { key: "alerts",    icon: "🚨", label: "Alerts"    },
  { key: "broadcast", icon: "📢", label: "Announce"  },
  { key: "chat",      icon: "💬", label: "Chat"      },
  { key: "dms",       icon: "✉️",  label: "DMs"       },
  { key: "directory", icon: "👥", label: "Directory" },
  { key: "settings",  icon: "⚙️",  label: "Settings"  },
];

export default function MobileNav({ activePanel, setActivePanel }) {
  return (
    <nav className="mob-nav">
      {NAV_ITEMS.map(item => (
        <div
          key={item.key}
          className={`mn-item${activePanel === item.key ? " active" : ""}`}
          onClick={() => setActivePanel(item.key)}
        >
          <span className="ni-icon">{item.icon}</span>
          {item.label}
        </div>
      ))}
    </nav>
  );
}

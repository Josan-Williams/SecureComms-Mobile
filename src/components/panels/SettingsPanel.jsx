// components/panels/SettingsPanel.jsx
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { db, auth } from "../../firebase";
import { useUser } from "../../contexts/UserContext";

function initials(name) {
  return String(name || "?").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

const ROLE_COLORS  = { admin: "#7c3aed", lecturer: "#d97706", student: "#059669" };
const ROLE_LABELS  = { admin: "Administrator", lecturer: "Lecturer", student: "Student" };
const ROLE_ICONS   = { admin: "👑", lecturer: "🎓", student: "📚" };

function Toggle({ on, onChange }) {
  return <div className={`toggle${on ? " on" : ""}`} onClick={() => onChange(!on)} />;
}

function ProfileField({ label, value }) {
  return (
    <div className="pf">
      <label>{label}</label>
      <div className="fv">{value}</div>
    </div>
  );
}

export default function SettingsPanel() {
  const { currentUser } = useUser();
  const savedPrefs = currentUser?.preferences ?? {};
  const [prefs, setPrefs] = useState({
    notifications: savedPrefs.notifications ?? true,
    sounds:        savedPrefs.sounds        ?? true,
    emailDigest:   savedPrefs.emailDigest   ?? false,
  });
  const [saving, setSaving] = useState(false);

  const avatarColor = ROLE_COLORS[currentUser?.role] ?? "#1340a8";
  const roleLabel   = ROLE_LABELS[currentUser?.role] ?? currentUser?.role;
  const roleIcon    = ROLE_ICONS[currentUser?.role]  ?? "👤";

  const handleToggle = async (key, value) => {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    if (!currentUser?.uid) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", currentUser.uid), { preferences: updated });
    } catch (err) {
      console.error("Preferences save error:", err);
      setPrefs(prefs);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel active">
      <div className="sp">

        {/* Profile card */}
        <div style={{ maxWidth:"560px" }}>
          <div className="prof-banner" />
          <div className="prof-body">
            <div className="prof-av-wrap">
              <div className="prof-av" style={{ background: avatarColor }}>
                {initials(currentUser?.name)}
              </div>
            </div>
            <div className="prof-name">{currentUser?.name}</div>
            <div className="prof-role">{roleIcon} {roleLabel}</div>
            <ProfileField label="Email" value={currentUser?.email} />
            <ProfileField label="Role"  value={<span style={{ color: avatarColor, fontWeight:700 }}>{roleIcon} {roleLabel}</span>} />
            <ProfileField label="Encryption" value={<span style={{ color:"var(--enc)", fontWeight:700 }}>🔒 End-to-End Encrypted</span>} />
            <ProfileField label="Sync"        value={<span style={{ color:"var(--success)", fontWeight:700 }}>● Live — real-time across all devices</span>} />
          </div>
        </div>

        {/* Permissions summary */}
        <div className="ss">
          <h3>🔐 Your Permissions</h3>
          <div className="sr">
            <div className="si2"><div className="sl2">Chat Rooms</div><div className="sd">Read and send messages in all chat rooms</div></div>
            <div style={{ color:"var(--enc)", fontWeight:700, fontSize:"12px" }}>✓ All roles</div>
          </div>
          <div className="sr">
            <div className="si2"><div className="sl2">Create Chat Groups</div><div className="sd">Create new chat rooms for members</div></div>
            <div style={{ color: (currentUser?.role === "admin" || currentUser?.role === "lecturer") ? "var(--enc)" : "var(--gray-300)", fontWeight:700, fontSize:"12px" }}>
              {(currentUser?.role === "admin" || currentUser?.role === "lecturer") ? "✓ Enabled" : "✗ Students only read"}
            </div>
          </div>
          <div className="sr">
            <div className="si2"><div className="sl2">Post Broadcasts & Alerts</div><div className="sd">Post to announcement and emergency channels</div></div>
            <div style={{ color: currentUser?.role === "admin" ? "var(--enc)" : "var(--gray-300)", fontWeight:700, fontSize:"12px" }}>
              {currentUser?.role === "admin" ? "✓ Enabled" : "✗ Admin only"}
            </div>
          </div>
          <div className="sr">
            <div className="si2"><div className="sl2">Manage User Roles</div><div className="sd">Assign admin, lecturer or student roles</div></div>
            <div style={{ color: currentUser?.role === "admin" ? "var(--enc)" : "var(--gray-300)", fontWeight:700, fontSize:"12px" }}>
              {currentUser?.role === "admin" ? "✓ Enabled" : "✗ Admin only"}
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="ss">
          <h3>
            🔔 Notifications
            {saving && <span style={{ fontSize:"10px", fontWeight:400, color:"var(--gray-500)", marginLeft:"8px" }}>Saving…</span>}
          </h3>
          {[
            { key:"notifications", label:"Push Notifications", desc:"Alerts for new messages" },
            { key:"sounds",        label:"Message Sounds",     desc:"Audio on incoming messages" },
            { key:"emailDigest",   label:"Email Digest",       desc:"Daily summary of missed messages" },
          ].map(item => (
            <div key={item.key} className="sr">
              <div className="si2"><div className="sl2">{item.label}</div><div className="sd">{item.desc}</div></div>
              <Toggle on={prefs[item.key]} onChange={val => handleToggle(item.key, val)} />
            </div>
          ))}
        </div>

        {/* About */}
        <div className="ss">
          <h3>ℹ️ About</h3>
          <p style={{ fontSize:"13px", color:"var(--gray-500)", lineHeight:1.7 }}>
            <strong style={{ color:"var(--gray-900)" }}>UTech SecureComm</strong> — Official messaging platform of the University of Technology, Jamaica.
          </p>
        </div>

        <button className="btn-signout" onClick={() => signOut(auth)}>🚪 Sign Out</button>
      </div>
    </div>
  );
}

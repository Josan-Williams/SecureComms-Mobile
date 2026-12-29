// components/panels/DirectoryPanel.jsx
import { useState, useEffect } from "react";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db }      from "../../firebase";
import { useUser } from "../../contexts/UserContext";

function initials(name) {
  return String(name || "?").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}
const AVATAR_COLORS = ["#1340a8","#7c3aed","#db2777","#d97706","#059669","#dc2626","#0284c7","#4f46e5"];
function colorForUid(uid) {
  let hash = 0;
  for (const c of String(uid)) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

const ROLES = [
  { key: "admin",    label: "Admin",    color: "#7c3aed", icon: "👑" },
  { key: "lecturer", label: "Lecturer", color: "#d97706", icon: "🎓" },
  { key: "student",  label: "Student",  color: "#059669", icon: "📚" },
];
const ROLE_MAP = Object.fromEntries(ROLES.map(r => [r.key, r]));

// ── Role selector ──────────────────────────────────────────────────────────
function RoleSelector({ user, currentAdminUid }) {
  const [pending,   setPending]   = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const isSelf = user.uid === currentAdminUid;

  const handleRoleClick = (roleKey) => {
    if (roleKey === user.role || isSelf) return;
    setPending(roleKey);
  };

  const confirmChange = async () => {
    if (!pending) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), { role: pending });
      setConfirmed(true);
      setTimeout(() => setConfirmed(false), 2500);
    } catch (err) {
      console.error("Role update failed:", err);
      alert("Failed to update role. Check your Firestore security rules.");
    } finally {
      setSaving(false);
      setPending(null);
    }
  };

  return (
    <div style={{
      marginTop:    "10px",
      width:        "100%",
      borderTop:    "1.5px solid var(--gray-100)",
      paddingTop:   "10px",
    }}>

      {/* Section label */}
      <div style={{
        fontSize:      "9px",
        fontWeight:    700,
        color:         isSelf ? "var(--gray-400)" : "var(--blue-700)",
        letterSpacing: ".08em",
        textTransform: "uppercase",
        marginBottom:  "7px",
        display:       "flex",
        alignItems:    "center",
        justifyContent:"center",
        gap:           "4px",
      }}>
        {isSelf ? "🔒 Your Role (locked)" : "⚙️ Change Role"}
      </div>

      {/* Role buttons */}
      <div style={{ display:"flex", gap:"5px", justifyContent:"center", flexWrap:"wrap" }}>
        {ROLES.map(role => {
          const isActive = user.role === role.key;
          return (
            <button
              key={role.key}
              onClick={() => handleRoleClick(role.key)}
              disabled={isSelf || saving || isActive}
              title={isSelf ? "Cannot change your own role" : isActive ? "Current role" : `Set to ${role.label}`}
              style={{
                padding:      "5px 10px",
                borderRadius: "7px",
                border:       `2px solid ${isActive ? role.color : "var(--gray-200)"}`,
                background:   isActive ? role.color : "#fff",
                color:        isActive ? "#fff"      : "var(--gray-600)",
                fontSize:     "11px",
                fontWeight:   700,
                cursor:       (isSelf || isActive) ? "default" : "pointer",
                opacity:      (isSelf && !isActive) ? 0.35 : 1,
                transition:   "all .15s",
                boxShadow:    isActive ? `0 2px 6px ${role.color}55` : "none",
              }}
            >
              {role.icon} {role.label}
            </button>
          );
        })}
      </div>

      {/* Confirmation prompt */}
      {pending && (
        <div style={{
          marginTop:    "8px",
          padding:      "8px 10px",
          background:   "#fffbeb",
          border:       "1.5px solid #fde68a",
          borderRadius: "8px",
          fontSize:     "11px",
          textAlign:    "left",
        }}>
          <div style={{ color:"var(--gray-700)", marginBottom:"7px" }}>
            Set <strong>{user.name?.split(" ")[0]}</strong> as{" "}
            <strong style={{ color: ROLE_MAP[pending]?.color }}>
              {ROLE_MAP[pending]?.icon} {ROLE_MAP[pending]?.label}
            </strong>?
          </div>
          <div style={{ display:"flex", gap:"6px" }}>
            <button
              onClick={() => setPending(null)}
              style={{ flex:1, padding:"4px 0", borderRadius:"6px", border:"1.5px solid var(--gray-200)", background:"#fff", fontSize:"11px", cursor:"pointer", fontWeight:600, color:"var(--gray-600)" }}
            >
              Cancel
            </button>
            <button
              onClick={confirmChange}
              disabled={saving}
              style={{ flex:1, padding:"4px 0", borderRadius:"6px", border:"none", background:"var(--blue-700)", color:"#fff", fontSize:"11px", cursor:"pointer", fontWeight:700 }}
            >
              {saving ? "Saving…" : "Confirm"}
            </button>
          </div>
        </div>
      )}

      {confirmed && (
        <div style={{ marginTop:"6px", fontSize:"11px", color:"var(--enc)", fontWeight:700, textAlign:"center" }}>
          ✓ Role updated successfully
        </div>
      )}
    </div>
  );
}

// ── Main panel ─────────────────────────────────────────────────────────────
export default function DirectoryPanel({ onOpenDM }) {
  const { currentUser }     = useUser();
  const [users,  setUsers]  = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), snap => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const filtered = users.filter(u => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return u.name?.toLowerCase().includes(s) ||
           u.email?.toLowerCase().includes(s) ||
           u.role?.toLowerCase().includes(s);
  });

  const ROLE_ORDER = { admin: 0, lecturer: 1, student: 2 };
  const sorted = [...filtered].sort((a, b) => {
    const ro = (ROLE_ORDER[a.role] ?? 3) - (ROLE_ORDER[b.role] ?? 3);
    return ro !== 0 ? ro : (a.name ?? "").localeCompare(b.name ?? "");
  });

  const isAdmin = currentUser?.role === "admin";

  return (
    <div className="panel active" style={{ flexDirection:"column" }}>

      {/* Search + member count */}
      <div style={{ padding:"10px 14px", borderBottom:"2px solid var(--blue-100)", background:"#fff", display:"flex", alignItems:"center", gap:"10px" }}>
        <input
          className="sinp"
          placeholder="Search by name, email or role…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth:"360px" }}
        />
        <span style={{ fontSize:"12px", color:"var(--gray-500)" }}>
          {sorted.length} {sorted.length === 1 ? "member" : "members"}
        </span>
      </div>

      {/* Admin hint banner */}
      {isAdmin && (
        <div style={{ padding:"7px 14px", background:"linear-gradient(90deg,#f5f3ff,#ede9fe)", borderBottom:"1.5px solid #ddd6fe", fontSize:"11px", color:"#5b21b6", fontWeight:600, display:"flex", alignItems:"center", gap:"6px" }}>
          ⚙️ As admin, you can change any user's role directly from their card below.
        </div>
      )}

      {/* Card grid */}
      <div className="dir-grid" style={{ flex:1 }}>
        {sorted.length === 0 && (
          <div style={{ gridColumn:"1/-1", textAlign:"center", color:"var(--gray-500)", fontSize:"13px", padding:"40px" }}>
            No members found for "{search}"
          </div>
        )}

        {sorted.map(user => {
          const isMe   = user.uid === currentUser?.uid;
          const role   = ROLE_MAP[user.role] ?? { label: user.role, color:"#64748b", icon:"👤" };

          return (
            <div
              key={user.uid ?? user.id}
              className="dir-card"
              style={{ alignItems:"center" }}
            >
              <div className="dir-av" style={{ background: colorForUid(user.uid ?? "") }}>
                {initials(user.name)}
              </div>

              <div className="dir-name">
                {user.name}
                {isMe && <span style={{ fontSize:"11px", color:"var(--gray-500)", fontWeight:400 }}> (You)</span>}
              </div>

              <div className="dir-role" style={{ background: role.color }}>
                {role.icon} {role.label}
              </div>

              <div className="dir-email">{user.email}</div>

              {!isMe && (
                <button className="btn-dm" onClick={() => onOpenDM?.(user)}>
                  ✉️ Message
                </button>
              )}

              {/* Role management — visible to admins on all cards */}
              {isAdmin && (
                <RoleSelector user={user} currentAdminUid={currentUser.uid} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

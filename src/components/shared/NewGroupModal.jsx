// components/shared/NewGroupModal.jsx
// Admin-only overlay for creating a new chat group.
// Writes a document to the Firestore "groups" collection.
// Students never see this component — ChatPanel only renders it for admins.

import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { useUser } from "../../contexts/UserContext";

const ICON_OPTIONS  = ["💬","🎓","🏛️","🎉","🔬","📚","🎨","🏆","🌍","🤝","💡","📌"];
const COLOR_OPTIONS = [
  "#1340a8","#1a56db","#7c3aed","#db2777",
  "#d97706","#059669","#dc2626","#0284c7",
];

export default function NewGroupModal({ onClose, onCreated }) {
  const { currentUser } = useUser();
  const [name,    setName]   = useState("");
  const [icon,    setIcon]   = useState("💬");
  const [color,   setColor]  = useState("#1340a8");
  const [saving,  setSaving] = useState(false);
  const [error,   setError]  = useState("");

  const handleCreate = async () => {
    if (!name.trim()) { setError("Please enter a group name."); return; }
    setSaving(true);
    setError("");
    try {
      const ref = await addDoc(collection(db, "groups"), {
        name:        name.trim(),
        icon,
        color,
        type:        "chat",           // students can read & post
        description: "",
        createdBy:   currentUser.uid,
        createdAt:   serverTimestamp(),
      });
      onCreated?.({ id: ref.id, name: name.trim(), icon, color, type: "chat" });
      onClose();
    } catch (err) {
      console.error("Create group error:", err);
      setError("Failed to create group. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    // .overlay.open → shown as flex (utech.css)
    <div className="overlay open" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ov-card">

        <h3>✨ New Chat Group</h3>
        <p>The group will be visible to all members immediately.</p>

        {/* Group name */}
        <label className="ov-label">Group Name</label>
        <input
          className="ov-input"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Study Group, Year 2 Chat…"
          maxLength={40}
          autoFocus
        />

        {/* Icon picker */}
        <label className="ov-label">Icon</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "7px", marginTop: "4px" }}>
          {ICON_OPTIONS.map(ic => (
            <button
              key={ic}
              onClick={() => setIcon(ic)}
              style={{
                width: "38px", height: "38px", fontSize: "20px",
                borderRadius: "9px", border: "2px solid",
                cursor: "pointer", background: icon === ic ? "var(--blue-50)" : "#fff",
                borderColor: icon === ic ? "var(--blue-600)" : "var(--gray-200)",
              }}
            >
              {ic}
            </button>
          ))}
        </div>

        {/* Colour picker */}
        <label className="ov-label">Colour</label>
        <div style={{ display: "flex", gap: "7px", marginTop: "4px", flexWrap: "wrap" }}>
          {COLOR_OPTIONS.map(c => (
            <button
              key={c}
              onClick={() => setColor(c)}
              style={{
                width: "30px", height: "30px", borderRadius: "50%",
                background: c, border: color === c ? "3px solid var(--gray-900)" : "3px solid transparent",
                cursor: "pointer",
              }}
            />
          ))}
        </div>

        {/* Preview */}
        <label className="ov-label">Preview</label>
        <div style={{ display: "flex", alignItems: "center", gap: "11px", padding: "10px 14px", background: "var(--blue-50)", borderRadius: "9px", border: "1px solid var(--blue-100)" }}>
          <div className="ri-av" style={{ background: color, borderRadius: "12px", width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>
            {icon}
          </div>
          <div>
            <div className="ri-name">{name || "Group name"}</div>
            <div className="ri-prev">Chat group · all members</div>
          </div>
        </div>

        {error && (
          <p style={{ color: "var(--danger)", fontSize: "12px", marginTop: "10px" }}>{error}</p>
        )}

        {/* Buttons */}
        <div className="ov-btns">
          <button className="btn-ov-cancel" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-ov-save"   onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create Group"}
          </button>
        </div>

      </div>
    </div>
  );
}

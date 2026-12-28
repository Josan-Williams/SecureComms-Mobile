// components/shared/NewChannelModal.jsx
// Admin-only modal for creating a new broadcast channel (announcement or alert).
// Simpler than NewGroupModal — no icon/colour picker, just name and description.

import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { useUser } from "../../contexts/UserContext";

const TYPE_CONFIG = {
  announcement: {
    label:       "Announcement Channel",
    icon:        "📢",
    color:       "#7c3aed",
    accentColor: "var(--blue-800)",
    placeholder: "e.g. Faculty Updates, Term Notices…",
  },
  alert: {
    label:       "Emergency Alert Channel",
    icon:        "🚨",
    color:       "#dc2626",
    accentColor: "#dc2626",
    placeholder: "e.g. Campus Security, Weather Alerts…",
  },
};

export default function NewChannelModal({ channelType = "announcement", onClose, onCreated }) {
  const { currentUser }         = useUser();
  const [name,    setName]      = useState("");
  const [desc,    setDesc]      = useState("");
  const [saving,  setSaving]    = useState(false);
  const [error,   setError]     = useState("");

  const config = TYPE_CONFIG[channelType] ?? TYPE_CONFIG.announcement;

  const handleCreate = async () => {
    if (!name.trim()) { setError("Please enter a channel name."); return; }
    setSaving(true);
    setError("");
    try {
      const ref = await addDoc(collection(db, "groups"), {
        name:        name.trim(),
        description: desc.trim(),
        icon:        config.icon,
        color:       config.color,
        type:        channelType,
        createdBy:   currentUser.uid,
        createdAt:   serverTimestamp(),
      });
      onCreated?.({ id: ref.id, name: name.trim(), icon: config.icon,
                    color: config.color, type: channelType });
      onClose();
    } catch (err) {
      console.error("Create channel error:", err);
      setError("Failed to create channel. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="overlay open"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="ov-card">
        <h3>
          {config.icon} New {config.label}
        </h3>
        <p>
          Only admins can post to this channel.
          All signed-in users will be able to read it.
        </p>

        {/* Channel name */}
        <label className="ov-label">Channel Name</label>
        <input
          className="ov-input"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder={config.placeholder}
          maxLength={50}
          autoFocus
        />

        {/* Description */}
        <label className="ov-label">Description (optional)</label>
        <input
          className="ov-input"
          value={desc}
          onChange={e => setDesc(e.target.value)}
          placeholder="What is this channel for?"
          maxLength={100}
        />

        {/* Preview */}
        <label className="ov-label">Preview</label>
        <div style={{
          display: "flex", alignItems: "center", gap: "11px",
          padding: "10px 14px", background: "var(--gray-50)",
          borderRadius: "9px", border: "1px solid var(--gray-200)",
        }}>
          <div style={{
            width: "44px", height: "44px", borderRadius: "12px",
            background: config.color, display: "flex",
            alignItems: "center", justifyContent: "center", fontSize: "20px",
          }}>
            {config.icon}
          </div>
          <div>
            <div className="ri-name">{name || "Channel name"}</div>
            <div className="ri-prev">{config.label} · admin posts only</div>
          </div>
        </div>

        {error && (
          <p style={{ color: "var(--danger)", fontSize: "12px", marginTop: "10px" }}>
            {error}
          </p>
        )}

        <div className="ov-btns">
          <button className="btn-ov-cancel" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button
            className="btn-ov-save"
            onClick={handleCreate}
            disabled={saving}
            style={{ background: channelType === "alert" ? "#dc2626" : undefined }}
          >
            {saving ? "Creating…" : `Create ${channelType === "alert" ? "Alert Channel" : "Channel"}`}
          </button>
        </div>
      </div>
    </div>
  );
}

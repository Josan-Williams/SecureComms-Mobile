// components/panels/BroadcastPanel.jsx
// Updated: only "admin" role can post. Lecturers and students are read-only.

import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db }           from "../../firebase";
import { useUser }      from "../../contexts/UserContext";
import { useMobile }    from "../../hooks/useMobile";
import ChatWindow       from "../shared/ChatWindow";
import NewChannelModal  from "../shared/NewChannelModal";

const TYPE_CONFIG = {
  announcement: {
    title:"📢 Announcements", emptyIcon:"📢", emptyTitle:"Announcements",
    emptyDesc:{ admin:"Create a channel, then select it to post.", other:"Select a channel to read announcements." },
    accentColor:"#7c3aed", newLabel:"+ New Channel",
  },
  alert: {
    title:"🚨 Emergency Alerts", emptyIcon:"🚨", emptyTitle:"Emergency Alerts",
    emptyDesc:{ admin:"Create an alert channel to post critical notices.", other:"Emergency alerts will appear here." },
    accentColor:"#dc2626", newLabel:"+ New Alert",
  },
};

export default function BroadcastPanel({ channelType = "announcement" }) {
  const { currentUser }            = useUser();
  const isMobile                   = useMobile();
  const [channels,  setChannels]  = useState([]);
  const [selected,  setSelected]  = useState(null);
  const [search,    setSearch]    = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showList,  setShowList]  = useState(true);

  // Only admins can post in broadcast channels
  const isAdmin    = currentUser?.role === "admin";
  const isReadOnly = !isAdmin;
  const config     = TYPE_CONFIG[channelType] ?? TYPE_CONFIG.announcement;

  useEffect(() => {
    const q = query(collection(db, "groups"), where("type","==",channelType));
    const unsub = onSnapshot(q, snap => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
      setChannels(list);
      setSelected(prev => prev ?? list[0] ?? null);
    });
    return () => unsub();
  }, [channelType]);

  useEffect(() => { setSelected(null); setSearch(""); setShowList(true); }, [channelType]);

  const handleSelect = (ch) => { setSelected(ch); if (isMobile) setShowList(false); };

  const filtered = channels.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="panel active">
      <div className="chat-layout">

        <div className={`list-pane${isMobile && !showList ? " hidden" : ""}`}>
          <div className="lp-hdr">
            <div className="lp-title">{config.title}</div>
            {isAdmin && (
              <button
                className="btn-new"
                onClick={() => setShowModal(true)}
                style={{ background: channelType === "alert" ? "linear-gradient(135deg,#dc2626,#b91c1c)" : undefined }}
              >
                {config.newLabel}
              </button>
            )}
          </div>

          <div className="lp-search">
            <input className="sinp" placeholder="Search channels…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div className="rlist">
            {filtered.length === 0 && (
              <div style={{ padding:"20px 14px", textAlign:"center", color:"var(--gray-500)", fontSize:"12px", lineHeight:1.7 }}>
                {channels.length === 0 ? (isAdmin ? `No channels yet. Click "${config.newLabel}" to create one.` : "No channels yet.") : "No results."}
              </div>
            )}
            {filtered.map(ch => (
              <div key={ch.id} className={`ri${selected?.id === ch.id ? " active" : ""}`} onClick={() => handleSelect(ch)}>
                <div className="ri-av" style={{ background: ch.color ?? config.accentColor }}>{ch.icon ?? config.emptyIcon}</div>
                <div className="ri-body">
                  <div className="ri-top">
                    <div className="ri-name">{ch.name}</div>
                    {isReadOnly && <span style={{ fontSize:"10px", color:"var(--gray-500)" }}>🔒</span>}
                  </div>
                  <div className="ri-prev">{isAdmin ? "You can post here" : "Read only"}</div>
                </div>
              </div>
            ))}
          </div>

          {isAdmin && (
            <div style={{ margin:"8px 10px", padding:"9px 12px", background: channelType==="alert" ? "#fef2f2" : "var(--blue-50)", border:`1.5px solid ${channelType==="alert" ? "#fecaca" : "var(--blue-100)"}`, borderRadius:"var(--r8)", fontSize:"11px", color: channelType==="alert" ? "#dc2626" : "var(--blue-800)", lineHeight:"1.6" }}>
              {channelType === "alert" ? "🚨" : "👑"} As an admin you can post to all {channelType === "alert" ? "alert" : "announcement"} channels.
            </div>
          )}
        </div>

        {selected ? (
          <ChatWindow
            collectionPath="messages"
            groupId={selected.id}
            headerName={selected.name}
            headerIcon={selected.icon ?? config.emptyIcon}
            headerColor={selected.color ?? config.accentColor}
            isReadOnly={isReadOnly}
            onBack={isMobile ? () => setShowList(true) : null}
          />
        ) : (
          <div className="chat-win">
            <div className="no-chat">
              <div className="nc-icon" style={{ background: channelType==="alert" ? "linear-gradient(135deg,#dc2626,#b91c1c)" : undefined }}>{config.emptyIcon}</div>
              <div style={{ fontSize:"16px", fontWeight:800, color:"var(--blue-900)" }}>{config.emptyTitle}</div>
              <div style={{ fontSize:"13px", color:"var(--gray-500)", textAlign:"center", maxWidth:"280px" }}>
                {isAdmin ? config.emptyDesc.admin : config.emptyDesc.other}
              </div>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <NewChannelModal
          channelType={channelType}
          onClose={() => setShowModal(false)}
          onCreated={ch => { setSelected(ch); if (isMobile) setShowList(false); }}
        />
      )}
    </div>
  );
}

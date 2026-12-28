// components/panels/ChatPanel.jsx
// Updated: "+ New" button shown for admin AND lecturer roles.

import { useState, useEffect } from "react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db }           from "../../firebase";
import { useUser }      from "../../contexts/UserContext";
import { useMobile }    from "../../hooks/useMobile";
import ChatWindow       from "../shared/ChatWindow";
import NewGroupModal    from "../shared/NewGroupModal";

export default function ChatPanel() {
  const { currentUser }               = useUser();
  const isMobile                      = useMobile();
  const [groups,        setGroups]    = useState([]);
  const [selectedGroup, setSelected]  = useState(null);
  const [showModal,     setShowModal] = useState(false);
  const [search,        setSearch]    = useState("");
  const [showList,      setShowList]  = useState(true);

  // Admins and lecturers can create new groups
  const canCreateGroup = currentUser?.role === "admin" || currentUser?.role === "lecturer";

  useEffect(() => {
    const q = query(collection(db, "groups"), where("type","==","chat"), orderBy("name","asc"));
    const unsub = onSnapshot(q, snap => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setGroups(list);
      setSelected(prev => prev ?? list[0] ?? null);
    });
    return () => unsub();
  }, []);

  const handleSelect = (group) => {
    setSelected(group);
    if (isMobile) setShowList(false);
  };

  const filtered = groups.filter(g =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="panel active">
      <div className="chat-layout">

        <div className={`list-pane${isMobile && !showList ? " hidden" : ""}`}>
          <div className="lp-hdr">
            <div className="lp-title">💬 Chat Rooms</div>
            {canCreateGroup && (
              <button className="btn-new" onClick={() => setShowModal(true)}>+ New</button>
            )}
          </div>
          <div className="lp-search">
            <input className="sinp" placeholder="Search rooms…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="rlist">
            {filtered.length === 0 && (
              <div style={{ padding:"20px", textAlign:"center", color:"var(--gray-500)", fontSize:"12px" }}>
                {groups.length === 0 ? "No groups yet." : "No results."}
              </div>
            )}
            {filtered.map(group => (
              <div
                key={group.id}
                className={`ri${selectedGroup?.id === group.id ? " active" : ""}`}
                onClick={() => handleSelect(group)}
              >
                <div className="ri-av" style={{ background: group.color ?? "#1340a8" }}>{group.icon ?? "💬"}</div>
                <div className="ri-body">
                  <div className="ri-top"><div className="ri-name">{group.name}</div></div>
                  <div className="ri-prev">{group.description || "Tap to open chat"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedGroup ? (
          <ChatWindow
            collectionPath="messages"
            groupId={selectedGroup.id}
            headerName={selectedGroup.name}
            headerIcon={selectedGroup.icon ?? "💬"}
            headerColor={selectedGroup.color ?? "#1340a8"}
            isReadOnly={false}
            onBack={isMobile ? () => setShowList(true) : null}
          />
        ) : (
          <div className="chat-win">
            <div className="no-chat">
              <div className="nc-icon">💬</div>
              <div style={{ fontSize:"16px", fontWeight:800, color:"var(--blue-900)" }}>UTech SecureComm</div>
              <div style={{ fontSize:"13px", color:"var(--gray-500)", textAlign:"center", maxWidth:"260px" }}>Select a room to start messaging.</div>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <NewGroupModal
          onClose={() => setShowModal(false)}
          onCreated={g => { setSelected(g); if (isMobile) setShowList(false); }}
        />
      )}
    </div>
  );
}

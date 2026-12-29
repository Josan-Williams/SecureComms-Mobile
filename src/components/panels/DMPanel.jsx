// components/panels/DMPanel.jsx
// Updated: students cannot start DMs with admin accounts.
// The canDM() helper enforces this in both the search results and
// when clicking existing threads or the Directory Message button.

import { useState, useEffect } from "react";
import {
  collection, query, where, orderBy, onSnapshot,
  doc, setDoc, serverTimestamp, getDoc,
} from "firebase/firestore";
import { db }        from "../../firebase";
import { useUser }   from "../../contexts/UserContext";
import { useMobile } from "../../hooks/useMobile";
import ChatWindow    from "../shared/ChatWindow";

function initials(name) {
  return String(name || "?").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}
const AVATAR_COLORS = ["#1340a8","#7c3aed","#db2777","#d97706","#059669","#dc2626","#0284c7","#4f46e5"];
function colorForUid(uid) {
  let hash = 0;
  for (const c of String(uid)) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}
function threadId(a, b) { return [a, b].sort().join("_"); }

// ── Permission rule ────────────────────────────────────────────────────────
// Students can DM students and lecturers.
// Lecturers and admins can DM anyone.
function canDM(senderRole, recipientRole) {
  if (senderRole === "student" && recipientRole === "admin") return false;
  return true;
}

export default function DMPanel({ pendingDM = null, onPendingDMClear }) {
  const { currentUser }           = useUser();
  const isMobile                  = useMobile();
  const [threads,  setThreads]   = useState([]);
  const [allUsers, setAllUsers]  = useState([]);
  const [search,   setSearch]    = useState("");
  const [selected, setSelected]  = useState(null);
  const [starting, setStarting]  = useState(false);
  const [showList, setShowList]  = useState(true);
  const [blocked,  setBlocked]   = useState(false); // true if pendingDM is blocked

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), snap => {
      setAllUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!currentUser?.uid) return;
    const q = query(
      collection(db, "directMessages"),
      where("participants", "array-contains", currentUser.uid),
      orderBy("updatedAt", "desc")
    );
    const unsub = onSnapshot(q, snap => {
      setThreads(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [currentUser?.uid]);

  // ── Handle incoming pendingDM from DirectoryPanel ──────────────────────
  useEffect(() => {
    if (!pendingDM || !currentUser) return;
    if (!canDM(currentUser.role, pendingDM.role)) {
      // Student tried to DM an admin via Directory — show a notice
      setBlocked(true);
      setTimeout(() => setBlocked(false), 3500);
      onPendingDMClear?.();
      return;
    }
    openThread(pendingDM).then(() => onPendingDMClear?.());
  }, [pendingDM]);

  // ── Search: filter by name/email, then apply canDM rule ───────────────
  const searchResults = search.trim().length > 0
    ? allUsers.filter(u =>
        u.uid !== currentUser?.uid &&
        canDM(currentUser?.role, u.role) &&
        (u.name?.toLowerCase().includes(search.toLowerCase()) ||
         u.email?.toLowerCase().includes(search.toLowerCase()))
      )
    : [];

  const openThread = async (otherUser) => {
    if (!otherUser?.uid) return;
    // Double-check permission even if called programmatically
    if (!canDM(currentUser?.role, otherUser.role)) {
      setBlocked(true);
      setTimeout(() => setBlocked(false), 3500);
      return;
    }
    setStarting(true);
    try {
      const tid  = threadId(currentUser.uid, otherUser.uid);
      const ref  = doc(db, "directMessages", tid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          participants: [currentUser.uid, otherUser.uid],
          participantNames: {
            [currentUser.uid]: currentUser.name,
            [otherUser.uid]:   otherUser.name,
          },
          updatedAt:   serverTimestamp(),
          lastMessage: "",
        });
      }
      setSelected({ threadId: tid, otherUser });
      setSearch("");
      if (isMobile) setShowList(false);
    } catch (err) {
      console.error("Open thread error:", err);
    } finally {
      setStarting(false);
    }
  };

  const handleAfterSend = async (text) => {
    if (!selected) return;
    try {
      await setDoc(
        doc(db, "directMessages", selected.threadId),
        { updatedAt: serverTimestamp(), lastMessage: text },
        { merge: true }
      );
    } catch (err) { console.error(err); }
  };

  const otherUserFromThread = (thread) => {
    const uid  = thread.participants?.find(p => p !== currentUser?.uid);
    const name = thread.participantNames?.[uid] ?? "Unknown";
    return { uid, name };
  };

  // For existing threads we look up the other user's role to check canDM
  const otherUserRoleFromThread = (thread) => {
    const uid = thread.participants?.find(p => p !== currentUser?.uid);
    return allUsers.find(u => u.uid === uid)?.role ?? "student";
  };

  const collectionPath = selected
    ? `directMessages/${selected.threadId}/messages`
    : null;

  const isStudent = currentUser?.role === "student";

  return (
    <div className="panel active">
      <div className="dm-layout">

        {/* ── Left: thread list + search ──────────────────── */}
        <div className={`dmlp${isMobile && !showList ? " hidden" : ""}`}>
          <div className="dmlh">
            <div className="dmlh-title">✉️ Direct Messages</div>
          </div>

          {/* Permission notice for students */}
          {isStudent && (
            <div style={{ margin:"6px 10px 0", padding:"7px 11px", background:"var(--blue-50)", border:"1.5px solid var(--blue-100)", borderRadius:"var(--r8)", fontSize:"11px", color:"var(--blue-800)", lineHeight:1.6 }}>
              📚 You can message students and lecturers.
            </div>
          )}

          {/* Blocked notice */}
          {blocked && (
            <div style={{ margin:"6px 10px 0", padding:"8px 11px", background:"#fef2f2", border:"1.5px solid #fecaca", borderRadius:"var(--r8)", fontSize:"11px", color:"var(--danger)", lineHeight:1.6, fontWeight:600 }}>
              🚫 Students cannot send direct messages to admin staff.
            </div>
          )}

          <div className="lp-search" style={{ marginTop:"8px" }}>
            <input
              className="sinp"
              placeholder="Search users to message…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Search results */}
          {search.trim().length > 0 && (
            <div style={{ flex:1, overflowY:"auto" }}>
              {searchResults.length === 0 ? (
                <div style={{ padding:"16px", textAlign:"center", color:"var(--gray-500)", fontSize:"12px" }}>
                  No users found for "{search}"
                  {isStudent && <div style={{ marginTop:"4px", color:"var(--gray-400)", fontSize:"11px" }}>Admin accounts are not available for student DMs.</div>}
                </div>
              ) : (
                searchResults.map(user => (
                  <div
                    key={user.uid}
                    className="dui"
                    onClick={() => !starting && openThread(user)}
                    style={{ opacity: starting ? 0.6 : 1, cursor: starting ? "wait" : "pointer" }}
                  >
                    <div className="duav" style={{ background: colorForUid(user.uid) }}>
                      {initials(user.name)}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div className="du-name">{user.name}</div>
                      <div className="du-prev">
                        {user.role === "admin" ? "👑 Admin" : user.role === "lecturer" ? "🎓 Lecturer" : "📚 Student"}
                      </div>
                    </div>
                    <span style={{ fontSize:"11px", color:"var(--blue-700)", fontWeight:700 }}>
                      Message →
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Existing threads */}
          {search.trim().length === 0 && (
            <div style={{ flex:1, overflowY:"auto" }}>
              {threads.length === 0 ? (
                <div style={{ padding:"20px 14px", textAlign:"center", color:"var(--gray-500)", fontSize:"12px", lineHeight:1.7 }}>
                  No conversations yet.<br />
                  Search for a user above<br />to start a direct message.
                </div>
              ) : (
                threads.map(thread => {
                  const other    = otherUserFromThread(thread);
                  const isActive = selected?.threadId === thread.id;
                  return (
                    <div
                      key={thread.id}
                      className={`dui${isActive ? " active" : ""}`}
                      onClick={() => openThread(other)}
                    >
                      <div className="duav" style={{ background: colorForUid(other.uid ?? "") }}>
                        {initials(other.name)}
                        <div className="duod" />
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div className="du-name">{other.name}</div>
                        <div className="du-prev">{thread.lastMessage || "Tap to chat"}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* ── Right: conversation or empty state ─────────── */}
        {selected && collectionPath ? (
          <ChatWindow
            collectionPath={collectionPath}
            headerName={selected.otherUser.name}
            headerIcon={initials(selected.otherUser.name)}
            headerColor={colorForUid(selected.otherUser.uid)}
            isReadOnly={false}
            onAfterSend={handleAfterSend}
            onBack={isMobile ? () => setShowList(true) : null}
          />
        ) : (
          <div className="dmw">
            <div className="no-chat">
              <div className="nc-icon">✉️</div>
              <div style={{ fontSize:"16px", fontWeight:800, color:"var(--blue-900)" }}>
                Direct Messages
              </div>
              <div style={{ fontSize:"13px", color:"var(--gray-500)", textAlign:"center", maxWidth:"260px" }}>
                {isStudent
                  ? "Search for a student or lecturer to start a conversation."
                  : "Search for any user to start a private conversation."}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

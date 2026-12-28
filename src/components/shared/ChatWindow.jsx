// components/shared/ChatWindow.jsx
// Added: onBack prop — when provided, shows a ← back button in the chat
// header. Used by panels on mobile to return to the room/thread list.

import { useState, useEffect, useRef } from "react";
import { collection, query, orderBy, limit, where, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage }   from "../../firebase";
import { useUser }        from "../../contexts/UserContext";
import MessageBubble      from "./MessageBubble";

const AVATAR_COLORS = ["#1340a8","#7c3aed","#db2777","#d97706","#059669","#dc2626","#0284c7","#4f46e5"];
function colorForUid(uid) {
  let hash = 0;
  for (const c of uid) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function groupByDate(messages) {
  const groups = []; let lastDate = null;
  for (const msg of messages) {
    const d     = msg.createdAt?.toDate ? msg.createdAt.toDate() : new Date();
    const label = d.toLocaleDateString([], { weekday:"long", month:"long", day:"numeric" });
    if (label !== lastDate) { groups.push({ type:"date", label }); lastDate = label; }
    groups.push({ type:"msg", msg });
  }
  return groups;
}

export default function ChatWindow({
  collectionPath = "messages",
  groupId,
  isReadOnly   = false,
  headerName   = "",
  headerIcon   = "💬",
  headerColor  = "#1340a8",
  onAfterSend,
  onBack = null,     // NEW — null on desktop, function on mobile
}) {
  const { currentUser }           = useUser();
  const [messages,  setMessages]  = useState([]);
  const [inputVal,  setInputVal]  = useState("");
  const [sending,   setSending]   = useState(false);
  const [uploadPct, setUploadPct] = useState(null);
  const bottomRef                 = useRef(null);
  const fileInputRef              = useRef(null);

  useEffect(() => {
    if (!collectionPath) return;
    if (collectionPath === "messages" && !groupId) return;
    const ref = collection(db, collectionPath);
    const q   = groupId
      ? query(ref, where("groupId","==",groupId), orderBy("createdAt","asc"), limit(50))
      : query(ref, orderBy("createdAt","asc"), limit(50));
    const unsub = onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [collectionPath, groupId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = inputVal.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      await addDoc(collection(db, collectionPath), {
        text, groupId: groupId ?? null,
        uid: currentUser.uid, displayName: currentUser.name,
        role: currentUser.role, createdAt: serverTimestamp(),
      });
      setInputVal(""); onAfterSend?.(text);
    } catch (err) { console.error("Send failed:", err); }
    finally { setSending(false); }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    const path     = `uploads/${collectionPath}/${currentUser.uid}/${Date.now()}_${safeName}`;
    const sRef     = storageRef(storage, path);
    const task     = uploadBytesResumable(sRef, file);
    setUploadPct(0);
    task.on("state_changed",
      snap => setUploadPct(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      err  => { console.error(err); setUploadPct(null); alert("Upload failed."); },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          await addDoc(collection(db, collectionPath), {
            text:"", fileUrl:url, fileName:file.name, fileSize:file.size, fileType:file.type,
            groupId: groupId ?? null, uid: currentUser.uid, displayName: currentUser.name,
            role: currentUser.role, createdAt: serverTimestamp(),
          });
          onAfterSend?.(file.name);
        } catch (err) { console.error(err); }
        finally { setUploadPct(null); }
      }
    );
  };

  const onKeyDown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };
  const items = groupByDate(messages);

  return (
    <div className="chat-win">

      {/* Header — back button appears on mobile */}
      <div className="chat-hdr">
        {onBack && (
          <button className="mob-back" onClick={onBack} title="Back">←</button>
        )}
        <div className="chat-av" style={{ background: headerColor }}>{headerIcon}</div>
        <div>
          <div className="chat-nm">{headerName}</div>
          <div className="chat-sb">
            <span className="enc-badge-sm">🔒 Encrypted</span>
            {isReadOnly && <span style={{ color:"var(--gray-500)", fontSize:"11px" }}>read-only</span>}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="msg-area">
        {items.length === 0 && (
          <div style={{ textAlign:"center", color:"var(--gray-500)", fontSize:"12px", marginTop:"40px" }}>
            No messages yet.{!isReadOnly && " Say hello!"}
          </div>
        )}
        {items.map((item, i) =>
          item.type === "date" ? (
            <div key={`d-${i}`} className="date-chip"><span>{item.label}</span></div>
          ) : (
            <MessageBubble
              key={item.msg.id}
              message={item.msg}
              isOwn={item.msg.uid === currentUser?.uid}
              avatarColor={colorForUid(item.msg.uid)}
            />
          )
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {!isReadOnly ? (
        <div className="msg-inp-wrap">
          <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.gif,.webp" style={{ display:"none" }} onChange={handleFileChange} />
          {uploadPct !== null ? (
            <div style={{ flex:1, display:"flex", flexDirection:"column", gap:"5px" }}>
              <div style={{ fontSize:"12px", color:"var(--blue-700)", fontWeight:600 }}>Uploading… {uploadPct}%</div>
              <div style={{ height:"6px", background:"var(--gray-200)", borderRadius:"3px", overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${uploadPct}%`, background:"linear-gradient(90deg,var(--blue-700),var(--blue-500))", borderRadius:"3px", transition:"width 0.2s" }} />
              </div>
            </div>
          ) : (
            <>
              <button className="emoji-btn" onClick={() => fileInputRef.current?.click()} title="Attach a file" disabled={sending}>📎</button>
              <input className="msg-inp" value={inputVal} onChange={e => setInputVal(e.target.value)} onKeyDown={onKeyDown} placeholder="Type a message or attach a file…" disabled={sending} />
              <button className="send-btn" onClick={sendMessage} disabled={!inputVal.trim() || sending}>➤</button>
            </>
          )}
        </div>
      ) : (
        <div className="restricted">🔒 Only admins can post here</div>
      )}
    </div>
  );
}

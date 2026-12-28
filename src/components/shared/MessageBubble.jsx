// components/shared/MessageBubble.jsx
function initials(name) {
  return String(name || "?").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

function roleTag(role) {
  if (role === "admin")    return { label: "Admin",    cls: "rtag rtag-admin"    };
  if (role === "lecturer") return { label: "Lecturer", cls: "rtag rtag-lecturer" };
  return                          { label: "Student",  cls: "rtag rtag-student"  };
}

function formatTime(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });
}

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes/1024).toFixed(1)} KB`;
  return `${(bytes/(1024*1024)).toFixed(1)} MB`;
}

function fileIcon(fileType = "") {
  if (fileType.startsWith("image/"))                                   return "🖼️";
  if (fileType === "application/pdf")                                  return "📄";
  if (fileType.includes("word"))                                       return "📝";
  if (fileType.includes("excel") || fileType.includes("spreadsheet")) return "📊";
  if (fileType.includes("powerpoint") || fileType.includes("presentation")) return "📑";
  return "📎";
}

function FileAttachment({ message, isOwn }) {
  const isImage = message.fileType?.startsWith("image/");
  if (isImage) {
    return (
      <a href={message.fileUrl} target="_blank" rel="noopener noreferrer">
        <img src={message.fileUrl} alt={message.fileName} style={{ maxWidth:"260px", maxHeight:"200px", borderRadius:"10px", display:"block", objectFit:"cover", border: isOwn ? "none" : "1px solid var(--gray-200)" }} />
      </a>
    );
  }
  const cardBg    = isOwn ? "#1340a8"                : "var(--gray-50)";
  const borderCol = isOwn ? "#1a56db"                : "var(--gray-200)";
  const textColor = isOwn ? "#fff"                   : "var(--gray-900)";
  const subColor  = isOwn ? "rgba(255,255,255,0.75)" : "var(--gray-500)";
  return (
    <div style={{ background:cardBg, border:`1px solid ${borderCol}`, borderRadius:"10px", padding:"10px 12px", display:"flex", alignItems:"center", gap:"10px", minWidth:"200px", maxWidth:"260px" }}>
      <div style={{ fontSize:"28px", flexShrink:0, width:"40px", height:"40px", display:"flex", alignItems:"center", justifyContent:"center", background: isOwn ? "rgba(255,255,255,0.15)" : "var(--gray-100)", borderRadius:"8px" }}>
        {fileIcon(message.fileType)}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:"12px", fontWeight:700, color:textColor, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{message.fileName}</div>
        <div style={{ fontSize:"10px", color:subColor, marginTop:"2px" }}>{formatSize(message.fileSize)}</div>
      </div>
      <a href={message.fileUrl} target="_blank" rel="noopener noreferrer" download={message.fileName}
        style={{ flexShrink:0, fontSize:"11px", fontWeight:700, padding:"4px 9px", borderRadius:"6px", textDecoration:"none", background: isOwn ? "rgba(255,255,255,0.2)" : "var(--blue-50)", color: isOwn ? "#fff" : "var(--blue-700)", border: isOwn ? "1px solid rgba(255,255,255,0.4)" : "1px solid var(--blue-100)", whiteSpace:"nowrap" }}
        onClick={e => e.stopPropagation()}>
        ↓ Open
      </a>
    </div>
  );
}

export default function MessageBubble({ message, isOwn, avatarColor = "#1340a8" }) {
  const tag     = roleTag(message.role);
  const hasFile = !!message.fileUrl;
  const hasText = !!message.text?.trim();

  return (
    <div className={`mg ${isOwn ? "own" : "other"}`}>
      <div className="msg-row">
        {!isOwn && (
          <div className="msg-av" style={{ background: avatarColor }}>
            {initials(message.displayName)}
          </div>
        )}
        <div>
          {!isOwn && (
            <div className="bsender">
              {message.displayName}
              <span className={tag.cls}>{tag.label}</span>
            </div>
          )}
          {hasFile && <div style={{ marginBottom: hasText ? "6px" : 0 }}><FileAttachment message={message} isOwn={isOwn} /></div>}
          {hasText && <div className="bubble">{message.text}</div>}
          <div className="bmeta">
            <span className="btime">{formatTime(message.createdAt)}</span>
            {isOwn && <span className="btick">✓✓</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

// App.jsx
import { signOut }  from "firebase/auth";
import { auth }     from "./firebase";
import { UserProvider, useUser } from "./contexts/UserContext";
import { useState } from "react";

import LoginScreen    from "./components/LoginScreen";
import Sidebar        from "./components/Sidebar";
import Topbar         from "./components/Topbar";
import MobileNav      from "./components/MobileNav";
import ChatPanel      from "./components/panels/ChatPanel";
import BroadcastPanel from "./components/panels/BroadcastPanel";
import DMPanel        from "./components/panels/DMPanel";
import DirectoryPanel from "./components/panels/DirectoryPanel";
import SettingsPanel  from "./components/panels/SettingsPanel";

function AppShell() {
  const { currentUser, authLoading } = useUser();
  const [activePanel,  setActivePanel] = useState("chat");
  const [pendingDM,    setPendingDM]   = useState(null);

  const handleOpenDM = (user) => {
    setPendingDM(user);
    setActivePanel("dms");
  };

  const renderPanel = () => {
    switch (activePanel) {
      case "chat":      return <ChatPanel />;
      case "broadcast": return <BroadcastPanel channelType="announcement" />;
      case "alerts":    return <BroadcastPanel channelType="alert" />;
      case "dms":       return (
        <DMPanel
          pendingDM={pendingDM}
          onPendingDMClear={() => setPendingDM(null)}
        />
      );
      case "directory": return <DirectoryPanel onOpenDM={handleOpenDM} />;
      case "settings":  return <SettingsPanel />;
      default:          return <ChatPanel />;
    }
  };

  if (authLoading) {
    return (
      <div className="screen active" style={{ alignItems:"center", justifyContent:"center", background:"var(--blue-900)", color:"#fff", fontFamily:"Outfit,sans-serif" }}>
        Loading…
      </div>
    );
  }

  if (!currentUser) return <LoginScreen />;

  return (
    <div id="appScreen" className="screen active">
      <Sidebar
        activePanel={activePanel}
        setActivePanel={setActivePanel}
        onSignOut={() => signOut(auth)}
      />
      <div className="content">
        <Topbar activePanel={activePanel} />
        {renderPanel()}
      </div>
      {/* Bottom nav — CSS hides this on desktop automatically */}
      <MobileNav activePanel={activePanel} setActivePanel={setActivePanel} />
    </div>
  );
}

export default function App() {
  return (
    <UserProvider>
      <AppShell />
    </UserProvider>
  );
}

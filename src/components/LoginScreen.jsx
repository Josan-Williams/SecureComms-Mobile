// components/LoginScreen.jsx
import { signInWithPopup } from "firebase/auth";
import { auth, provider }  from "../firebase";

export default function LoginScreen() {
  const signIn = () => signInWithPopup(auth, provider);

  return (
    <div id="loginScreen" className="screen active">
      <div className="login-card">

        {/* Brand header */}
        <div className="lh">
          <div className="lh-ring">
            {/* UTech coat of arms — saved locally in /public/utech-logo.png */}
            <img
              src="/utech-logo.png"
              alt="UTech"
              style={{
                width:     "38px",
                height:    "38px",
                objectFit: "contain",
                borderRadius: "50%",
              }}
            />
          </div>
          <div>
            <div className="lh-app">UTech SecureComm</div>
            <div className="lh-sub">University of Technology, Jamaica</div>
          </div>
        </div>

        <div className="enc-badge">🔒 End-to-End Encrypted · Real-Time</div>
        <div className="divider" />

        <div className="ltitle">Sign In</div>
        <div className="lsub">Sign in with your Google account to continue</div>

        <button className="btn-login" onClick={signIn}>
          🔐 Sign In with Google
        </button>

        <div className="hint-box" style={{ marginTop: "14px" }}>
          Your role is assigned automatically based on your Google account.
          Admin accounts can create groups and manage users.
          Lecturer accounts can create chat groups.
          All other accounts are treated as students.
        </div>
      </div>
    </div>
  );
}

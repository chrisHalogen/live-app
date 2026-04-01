import { useState } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  ControlBar,
  useParticipants,
  useConnectionState,
} from "@livekit/components-react";
// We still import styles for the ControlBar buttons
import "@livekit/components-styles";

export default function App() {
  const [token, setToken] = useState("");
  const [role, setRole] = useState(null);
  const roomName = "audio-call-room";

  // Safety check: Ensure the LiveKit URL is loaded from Docker/Vite
  const livekitUrl = import.meta.env.VITE_LIVEKIT_URL;

  const joinCall = async (selectedRole) => {
    try {
      const response = await fetch(
        `/api/get-livekit-token?room=${roomName}&role=${selectedRole}`,
      );
      const data = await response.json();

      if (data.token) {
        setRole(selectedRole);
        setToken(data.token);
      }
    } catch (error) {
      console.error("Error fetching token:", error);
    }
  };

  if (!livekitUrl) {
    return (
      <div style={styles.container}>
        <h2>⚠️ Configuration Error</h2>
        <p>VITE_LIVEKIT_URL is missing or undefined.</p>
        <p>Check your .env file and restart your React Docker container.</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div style={styles.container}>
        <h1>Audio Calling App</h1>
        <p>Join the call as:</p>
        <div style={styles.buttonGroup}>
          <button style={styles.button} onClick={() => joinCall("person1")}>
            Person 1
          </button>
          <button style={styles.button} onClick={() => joinCall("person2")}>
            Person 2
          </button>
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom
      video={false}
      audio={true}
      token={token}
      serverUrl={livekitUrl}
      connect={true} // Explicitly tell it to connect
      // Removed data-lk-theme="default" so it doesn't break our custom flex layout!
      style={styles.roomContainer}
      onDisconnected={() => {
        setToken("");
        setRole(null);
      }}
      onError={(err) => console.error("LiveKit Error:", err)}
    >
      <AudioCallUI role={role} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

// --- The Call UI Component ---
function AudioCallUI({ role }) {
  const participants = useParticipants();
  const connectionState = useConnectionState();

  return (
    <div style={styles.callInterface}>
      <div style={styles.statusHeader}>
        <h2>📞 Active Call</h2>
        <p
          style={{
            color: connectionState === "connected" ? "#4ade80" : "#fbbf24",
            margin: "5px 0 0 0",
            fontWeight: "bold",
          }}
        >
          Status: {connectionState}
        </p>
      </div>

      <div style={styles.participantList}>
        <h3 style={{ marginTop: 0 }}>In this call:</h3>
        {participants.length === 0 ? (
          <p style={{ color: "#94a3b8" }}>Waiting for others to join...</p>
        ) : (
          <ul style={{ listStyleType: "none", padding: 0, margin: 0 }}>
            {participants.map((p) => (
              <li key={p.identity} style={styles.participantItem}>
                <div style={styles.avatar}>
                  {p.name ? p.name.charAt(0).toUpperCase() : "?"}
                </div>
                <span>
                  {p.name} {p.isLocal ? "(You)" : ""}
                  {p.isSpeaking && " 🔊"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={styles.controlWrapper}>
        <ControlBar
          controls={{
            microphone: true,
            camera: false,
            screenShare: false,
            leave: true,
          }}
        />
      </div>
    </div>
  );
}

// --- Basic Inline Styles ---
const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    width: "100vw",
    backgroundColor: "#111",
    color: "white",
    fontFamily: "sans-serif",
  },
  buttonGroup: {
    display: "flex",
    gap: "20px",
    marginTop: "20px",
  },
  button: {
    padding: "15px 30px",
    fontSize: "18px",
    cursor: "pointer",
    backgroundColor: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: "bold",
  },
  roomContainer: {
    height: "100vh",
    width: "100vw",
    backgroundColor: "#0f172a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: 0,
    padding: 0,
  },
  callInterface: {
    backgroundColor: "#1e293b",
    padding: "30px",
    borderRadius: "16px",
    width: "90%",
    maxWidth: "400px",
    color: "white",
    fontFamily: "sans-serif",
    boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
    display: "flex",
    flexDirection: "column",
    gap: "25px",
  },
  statusHeader: {
    textAlign: "center",
    borderBottom: "1px solid #334155",
    paddingBottom: "15px",
  },
  participantList: {
    flexGrow: 1,
    minHeight: "150px",
  },
  participantItem: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    padding: "10px 0",
    fontSize: "18px",
  },
  avatar: {
    width: "45px",
    height: "45px",
    backgroundColor: "#3b82f6",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "20px",
  },
  controlWrapper: {
    display: "flex",
    justifyContent: "center",
    paddingTop: "20px",
    borderTop: "1px solid #334155",
  },
};

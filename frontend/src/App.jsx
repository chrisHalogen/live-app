// frontend/src/App.jsx
import { useState } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useTracks,
  useLocalParticipant,
  useRoomContext,
  VideoTrack,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react"; // Optional icons

export default function App() {
  const [token, setToken] = useState("");
  const [role, setRole] = useState(null);
  const roomName = "custom-video-room";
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

  if (!livekitUrl)
    return <div style={styles.error}>VITE_LIVEKIT_URL is missing!</div>;

  // 1. Join Screen
  if (!token) {
    return (
      <div style={styles.container}>
        <h1 style={{ marginBottom: "10px" }}>Custom Video App</h1>
        <p style={{ color: "#94a3b8", marginBottom: "30px" }}>
          Select your identity to join the room
        </p>
        <div style={styles.buttonGroup}>
          <button
            style={styles.primaryButton}
            onClick={() => joinCall("user1")}
          >
            Join as User 1
          </button>
          <button
            style={styles.primaryButton}
            onClick={() => joinCall("user2")}
          >
            Join as User 2
          </button>
        </div>
      </div>
    );
  }

  // 2. The Custom Room Wrapper
  return (
    <LiveKitRoom
      video={true} // Auto-request camera
      audio={true} // Auto-request mic
      token={token}
      serverUrl={livekitUrl}
      connect={true}
      // CRITICAL: We do NOT use data-lk-theme="default" here.
      style={styles.roomContainer}
      onDisconnected={() => {
        setToken("");
        setRole(null);
      }}
    >
      <CustomCallInterface />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

// --- MAIN CUSTOM UI COMPONENT ---
function CustomCallInterface() {
  return (
    <div style={styles.interfaceWrapper}>
      {/* Top Header / Branding */}
      <div style={styles.header}>
        <div style={styles.logo}>📷 MyCustomApp</div>
        <div style={styles.badge}>Live</div>
      </div>

      {/* The Custom Video Layout */}
      <CustomVideoGrid />

      {/* The Custom Bottom Control Bar */}
      <CustomControls />
    </div>
  );
}

// --- CUSTOM VIDEO GRID ---
function CustomVideoGrid() {
  // Grab all camera and screen-share tracks in the room (including your own)
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }, // False ensures we also see our local camera
  );

  return (
    <div style={styles.videoGrid}>
      {tracks.map((trackRef) => (
        <div key={trackRef.participant.identity} style={styles.videoTile}>
          {/* Renders the actual <video> HTML element */}
          <VideoTrack trackRef={trackRef} style={styles.videoElement} />

          {/* Custom Overlay for User Name */}
          <div style={styles.nameOverlay}>
            {trackRef.participant.name}{" "}
            {trackRef.participant.isLocal ? "(You)" : ""}
          </div>

          {/* Custom Overlay for Mute Status */}
          {!trackRef.participant.isMicrophoneEnabled && (
            <div style={styles.muteOverlay}>
              <MicOff size={16} color="white" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// --- CUSTOM CONTROL BAR ---
function CustomControls() {
  // Gives us direct control over our local camera and mic hardware
  const { isMicrophoneEnabled, isCameraEnabled, localParticipant } =
    useLocalParticipant();
  // Gives us the ability to disconnect from the room manually
  const room = useRoomContext();

  const toggleMic = () => {
    localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  };

  const toggleCam = () => {
    localParticipant.setCameraEnabled(!isCameraEnabled);
  };

  const leaveRoom = () => {
    room.disconnect();
  };

  return (
    <div style={styles.controlBar}>
      <button
        onClick={toggleMic}
        style={isMicrophoneEnabled ? styles.controlBtn : styles.controlBtnMuted}
      >
        {isMicrophoneEnabled ? <Mic /> : <MicOff />}
      </button>

      <button
        onClick={toggleCam}
        style={isCameraEnabled ? styles.controlBtn : styles.controlBtnMuted}
      >
        {isCameraEnabled ? <Video /> : <VideoOff />}
      </button>

      <button onClick={leaveRoom} style={styles.leaveBtn}>
        <PhoneOff />
      </button>
    </div>
  );
}

// --- CUSTOM STYLES (Easily convertible to standard CSS or Tailwind) ---
const styles = {
  error: {
    display: "flex",
    height: "100vh",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111",
    color: "red",
    fontSize: "20px",
  },
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    width: "100vw",
    backgroundColor: "#0f172a",
    color: "white",
    fontFamily: "sans-serif",
    margin: 0,
  },
  buttonGroup: { display: "flex", gap: "20px" },
  primaryButton: {
    padding: "14px 28px",
    fontSize: "16px",
    cursor: "pointer",
    backgroundColor: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: "bold",
    transition: "background-color 0.2s",
  },
  roomContainer: {
    height: "100vh",
    width: "100vw",
    backgroundColor: "#020617",
    margin: 0,
    padding: 0,
    overflow: "hidden",
  },

  // App Layout
  interfaceWrapper: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    width: "100%",
    position: "relative",
  },
  header: {
    padding: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "absolute",
    top: 0,
    width: "100%",
    boxSizing: "border-box",
    zIndex: 10,
  },
  logo: {
    color: "white",
    fontSize: "20px",
    fontWeight: "bold",
    textShadow: "0px 2px 4px rgba(0,0,0,0.5)",
  },
  badge: {
    backgroundColor: "#ef4444",
    color: "white",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "bold",
    textTransform: "uppercase",
  },

  // Video Grid Styling
  videoGrid: {
    flexGrow: 1,
    display: "flex",
    flexWrap: "wrap",
    gap: "15px",
    padding: "80px 20px 100px 20px",
    justifyContent: "center",
    alignItems: "center",
    boxSizing: "border-box",
  },
  videoTile: {
    position: "relative",
    flex: "1 1 400px",
    maxWidth: "800px",
    minWidth: "300px",
    aspectRatio: "16/9",
    backgroundColor: "#1e293b",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
  },
  videoElement: { width: "100%", height: "100%", objectFit: "cover" },

  // Overlays
  nameOverlay: {
    position: "absolute",
    bottom: "15px",
    left: "15px",
    backgroundColor: "rgba(0,0,0,0.6)",
    color: "white",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "14px",
    fontFamily: "sans-serif",
    backdropFilter: "blur(4px)",
  },
  muteOverlay: {
    position: "absolute",
    top: "15px",
    right: "15px",
    backgroundColor: "#ef4444",
    padding: "8px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.4)",
  },

  // Control Bar
  controlBar: {
    position: "absolute",
    bottom: "30px",
    left: "50%",
    transform: "translateX(-50%)",
    display: "flex",
    gap: "20px",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    padding: "15px 25px",
    borderRadius: "50px",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255,255,255,0.1)",
  },
  controlBtn: {
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: "#334155",
    color: "white",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s",
  },
  controlBtnMuted: {
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: "#ef4444",
    color: "white",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s",
  },
  leaveBtn: {
    width: "60px",
    height: "50px",
    borderRadius: "25px",
    border: "none",
    backgroundColor: "#dc2626",
    color: "white",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s",
  },
};

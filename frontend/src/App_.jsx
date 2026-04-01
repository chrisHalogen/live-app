// frontend/src/App.jsx
import { useState } from "react";
import {
  LiveKitRoom,
  VideoConference,
  RoomAudioRenderer,
  GridLayout,
  ParticipantTile,
  useTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import "@livekit/components-styles";

export default function App() {
  const [token, setToken] = useState("");
  const [role, setRole] = useState(null);
  const roomName = "main-broadcast";

  const joinRoom = async (selectedRole) => {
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

  if (!token) {
    return (
      <div style={styles.container}>
        <h1>Live Stream App</h1>
        <div style={styles.buttonGroup}>
          <button style={styles.button} onClick={() => joinRoom("streamer")}>
            Join as Streamer
          </button>
          <button style={styles.button} onClick={() => joinRoom("audience")}>
            Join as Audience
          </button>
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom
      video={role === "streamer"}
      audio={role === "streamer"}
      token={token}
      serverUrl={import.meta.env.VITE_LIVEKIT_URL}
      data-lk-theme="default"
      style={{ height: "100vh", backgroundColor: "#000" }}
      onDisconnected={() => {
        setToken("");
        setRole(null);
      }}
    >
      {role === "streamer" ? <StreamerView /> : <AudienceView />}
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function StreamerView() {
  return (
    <div style={{ height: "100%" }}>
      <VideoConference />
    </div>
  );
}

function AudienceView() {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: true },
  );

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ flexGrow: 1, padding: "10px" }}>
        <GridLayout tracks={tracks} style={{ height: "calc(100vh - 60px)" }}>
          <ParticipantTile />
        </GridLayout>
      </div>
      <div style={styles.footer}>
        <p style={{ margin: 0 }}>🔴 You are watching the live stream</p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    backgroundColor: "#111",
    color: "white",
    fontFamily: "sans-serif",
  },
  buttonGroup: { display: "flex", gap: "15px", marginTop: "20px" },
  button: {
    padding: "12px 24px",
    fontSize: "16px",
    cursor: "pointer",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
  },
  footer: {
    height: "60px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111",
    color: "#fff",
  },
};

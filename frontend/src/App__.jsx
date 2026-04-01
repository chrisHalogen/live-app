// App.jsx
import { useState, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import {
  LiveKitRoom,
  VideoConference,
  RoomAudioRenderer,
  GridLayout,
  ParticipantTile,
  useTracks,
  useRoomContext,
} from "@livekit/components-react";
import { Track, LocalVideoTrack, LocalAudioTrack } from "livekit-client";
import "@livekit/components-styles";

// --- MAIN APP ROUTER ---
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/stream" element={<StreamerPage />} />
        <Route path="/watch" element={<AudiencePage />} />
      </Routes>
    </BrowserRouter>
  );
}

// --- HOME PAGE (Route: /) ---
function Home() {
  const navigate = useNavigate();
  return (
    <div style={styles.container}>
      <h1>Live Stream Dashboard</h1>
      <div style={styles.buttonGroup}>
        <button style={styles.button} onClick={() => navigate("/stream")}>
          Go to Streamer Studio
        </button>
        <button
          style={styles.buttonAudience}
          onClick={() => navigate("/watch")}
        >
          Go to Audience View
        </button>
      </div>
    </div>
  );
}

// --- STREAMER PAGE (Route: /stream) ---
function StreamerPage() {
  const [token, setToken] = useState("");

  useEffect(() => {
    fetch(`/api/get-livekit-token?room=main-broadcast&role=streamer`)
      .then((res) => res.json())
      .then((data) => setToken(data.token))
      .catch(console.error);
  }, []);

  if (!token) return <div style={styles.container}>Loading Studio...</div>;

  return (
    <LiveKitRoom
      video={true}
      audio={true}
      token={token}
      serverUrl={import.meta.env.VITE_LIVEKIT_URL}
      data-lk-theme="default"
      style={{ height: "100vh", display: "flex", flexDirection: "column" }}
    >
      {/* Custom tool to stream local video files */}
      <LocalVideoBroadcaster />

      {/* Standard Streamer UI */}
      <div style={{ flexGrow: 1 }}>
        <VideoConference />
      </div>
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

// --- LOCAL VIDEO STREAMING COMPONENT ---
function LocalVideoBroadcaster() {
  const room = useRoomContext();
  const videoRef = useRef(null);
  const [isStreamingFile, setIsStreamingFile] = useState(false);
  const [publishedTracks, setPublishedTracks] = useState([]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Load file into the hidden video element
    const fileUrl = URL.createObjectURL(file);
    videoRef.current.src = fileUrl;

    // Play it so we can capture the stream
    await videoRef.current.play();
    setIsStreamingFile(true);

    // Capture the WebRTC media stream directly from the playing video
    const stream = videoRef.current.captureStream();
    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    const tracksToKeep = [];

    // Publish Video
    if (videoTrack) {
      const lkVideoTrack = new LocalVideoTrack(videoTrack);
      const pub = await room.localParticipant.publishTrack(lkVideoTrack, {
        name: "local-file-video",
        // Pro-tip: Publish as ScreenShare so LiveKit UI automatically makes it fullscreen
        source: Track.Source.ScreenShare,
      });
      tracksToKeep.push(pub);
    }

    // Publish Audio
    if (audioTrack) {
      const lkAudioTrack = new LocalAudioTrack(audioTrack);
      const pub = await room.localParticipant.publishTrack(lkAudioTrack, {
        name: "local-file-audio",
        source: Track.Source.ScreenShareAudio,
      });
      tracksToKeep.push(pub);
    }

    setPublishedTracks(tracksToKeep);
  };

  const stopFileStream = () => {
    // Unpublish tracks from the room
    publishedTracks.forEach((pub) => {
      room.localParticipant.unpublishTrack(pub.track);
    });
    setPublishedTracks([]);

    // Stop the local HTML video element
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.src = "";
    }
    setIsStreamingFile(false);
  };

  return (
    <div style={styles.broadcasterBar}>
      <span style={{ marginRight: "15px" }}>🎬 Stream Local Video File:</span>
      {!isStreamingFile ? (
        <input type="file" accept="video/*" onChange={handleFileUpload} />
      ) : (
        <button
          onClick={stopFileStream}
          style={{ backgroundColor: "red", color: "white" }}
        >
          Stop File Stream
        </button>
      )}

      {/* Hidden video element used purely for stream extraction */}
      <video ref={videoRef} style={{ display: "none" }} controls={false} loop />
    </div>
  );
}

// --- AUDIENCE PAGE (Route: /watch) ---
function AudiencePage() {
  const [token, setToken] = useState("");

  useEffect(() => {
    fetch(`/api/get-livekit-token?room=main-broadcast&role=audience`)
      .then((res) => res.json())
      .then((data) => setToken(data.token))
      .catch(console.error);
  }, []);

  if (!token)
    return <div style={styles.container}>Connecting to broadcast...</div>;

  return (
    <LiveKitRoom
      video={false} // Audience cannot publish
      audio={false}
      token={token}
      serverUrl={import.meta.env.VITE_LIVEKIT_URL}
      data-lk-theme="default"
      style={{ height: "100vh", backgroundColor: "#000" }}
    >
      <AudienceView />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function AudienceView() {
  // Subscribe to the Streamer's camera AND the local video file (which we published as ScreenShare)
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
        <GridLayout tracks={tracks} style={{ height: "calc(100vh - 50px)" }}>
          <ParticipantTile />
        </GridLayout>
      </div>
      <div style={styles.audienceFooter}>
        <p style={{ margin: 0 }}>🔴 Live Broadcast</p>
      </div>
    </div>
  );
}

// --- STYLES ---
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
  buttonAudience: {
    padding: "12px 24px",
    fontSize: "16px",
    cursor: "pointer",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
  },
  broadcasterBar: {
    backgroundColor: "#222",
    padding: "15px",
    color: "white",
    display: "flex",
    alignItems: "center",
    borderBottom: "1px solid #444",
  },
  audienceFooter: {
    height: "50px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111",
    color: "#fff",
  },
};

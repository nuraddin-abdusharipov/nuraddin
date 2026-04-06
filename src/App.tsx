/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { LandingPage } from "./components/LandingPage";
import { JoinModal } from "./components/JoinModal";
import { RoomPage } from "./pages/RoomPage";
import { AdminPanel } from "./components/AdminPanel";
import { useWebRTC } from "./hooks/useWebRTC";
import { useRoomStore } from "./store/useRoomStore";

export default function App() {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const { isJoined, setIsJoined } = useRoomStore();
  const {
    localStream,
    remoteStreams,
    notifications,
    joinRoom,
    sendMessage,
    reportUser,
    toggleMic,
    toggleCam,
  } = useWebRTC();

  useEffect(() => {
    (window as any).openAdmin = () => setIsAdminOpen(true);
  }, []);

  const handleJoin = (nickname: string, profile: any) => {
    joinRoom(nickname, profile);
    setIsJoinModalOpen(false);
  };

  const handleLeave = () => {
    window.location.reload(); // Simple way to leave and reset state
  };

  return (
    <>
      {isJoined ? (
        <RoomPage
          localStream={localStream}
          remoteStreams={remoteStreams}
          notifications={notifications}
          onSendMessage={sendMessage}
          onReportUser={reportUser}
          onToggleMic={toggleMic}
          onToggleCam={toggleCam}
          onLeave={handleLeave}
        />
      ) : (
        <>
          <LandingPage onJoin={() => setIsJoinModalOpen(true)} />
          <JoinModal
            isOpen={isJoinModalOpen}
            onClose={() => setIsJoinModalOpen(false)}
            onJoin={handleJoin}
          />
        </>
      )}
      {isAdminOpen && <AdminPanel onClose={() => setIsAdminOpen(false)} />}
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import Peer, { MediaConnection } from "peerjs";
import { io, Socket } from "socket.io-client";
import { useRoomStore, User, Message } from "../store/useRoomStore";

export function useWebRTC() {
  const socketRef = useRef<Socket | null>(null);
  const peerRef = useRef<Peer | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [notifications, setNotifications] = useState<string[]>([]);
  const callsRef = useRef<Map<string, MediaConnection>>(new Map());

  const {
    currentUser,
    setCurrentUser,
    setUsers,
    addUser,
    removeUser,
    updateUserStatus,
    setMessages,
    addMessage,
    setIsJoined,
  } = useRoomStore();

  const addNotification = (msg: string) => {
    setNotifications((prev) => [...prev, msg]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n !== msg));
    }, 5000);
  };

  useEffect(() => {
    const socket = io();
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    socket.on("room-state", (state: { users: User[]; messages: Message[] }) => {
      console.log("Received room state:", state.users);
      setUsers(state.users);
      setMessages(state.messages);
      setIsJoined(true);
      
      const me = state.users.find(u => u.id === socket.id);
      if (me) {
        setCurrentUser(me);
      } else {
        console.warn("Could not find myself in room state");
      }

      // Call all existing users
      state.users.forEach(user => {
        if (user.id !== socket.id && localStreamRef.current && peerRef.current) {
          console.log("Calling existing user:", user.nickname);
          const call = peerRef.current.call(`stranger-live-${user.id}`, localStreamRef.current);
          call.on("stream", (remoteStream) => {
            setRemoteStreams((prev) => new Map(prev).set(user.id, remoteStream));
          });
          callsRef.current.set(user.id, call);
        }
      });
    });

    socket.on("user-joined", (user: User) => {
      console.log("User joined:", user.nickname);
      // Avoid adding self if somehow received
      if (user.id === socket.id) return;
      
      // Update users list if not already present
      const currentUsers = useRoomStore.getState().users;
      if (!currentUsers.find(u => u.id === user.id)) {
        addUser(user);
      }
      
      addNotification(`${user.nickname} joined the room`);
      
      // Wait a bit for the new user's peer to be ready
      setTimeout(() => {
        if (localStreamRef.current && peerRef.current) {
          console.log("Calling new user:", user.nickname);
          const call = peerRef.current.call(`stranger-live-${user.id}`, localStreamRef.current);
          call.on("stream", (remoteStream) => {
            setRemoteStreams((prev) => new Map(prev).set(user.id, remoteStream));
          });
          callsRef.current.set(user.id, call);
        }
      }, 2000);
    });

    socket.on("user-left", (userId: string) => {
      const user = useRoomStore.getState().users.find(u => u.id === userId);
      if (user) addNotification(`${user.nickname} left the room`);
      
      removeUser(userId);
      setRemoteStreams((prev) => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
      const call = callsRef.current.get(userId);
      if (call) {
        call.close();
        callsRef.current.delete(userId);
      }
    });

    socket.on("new-message", (message: Message) => {
      addMessage(message);
    });

    socket.on("user-status-updated", (status: { id: string; micEnabled?: boolean; camEnabled?: boolean }) => {
      updateUserStatus(status.id, status);
      // If camera was disabled, we might want to clear the stream for that user
      if (status.camEnabled === false) {
        // Handled by UI rendering based on camEnabled status
      }
    });

    socket.on("error-message", (message: string) => {
      alert(message); // Simple alert for demo, could be a toast
    });

    return () => {
      socket.disconnect();
      if (peerRef.current) peerRef.current.destroy();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const joinRoom = async (nickname: string, profile: any) => {
    try {
      // Ensure socket is connected
      if (!socketRef.current?.connected) {
        console.log("Waiting for socket connection...");
        await new Promise((resolve) => {
          socketRef.current?.once("connect", resolve);
        });
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      setLocalStream(stream);

      // Create peer with socket ID (sanitized)
      const socketId = socketRef.current?.id?.replace(/[^a-zA-Z0-9-_]/g, "");
      console.log("Creating peer with socket ID:", socketId);
      
      const peer = new Peer(`stranger-live-${socketId}`, {
        config: {
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
            { urls: "stun:stun2.l.google.com:19302" },
            { urls: "stun:stun3.l.google.com:19302" },
            { urls: "stun:stun4.l.google.com:19302" },
          ],
        },
      });
      peerRef.current = peer;

      peer.on("open", (peerId) => {
        console.log("Peer opened with ID:", peerId);
        socketRef.current?.emit("join-room", {
          peerId,
          nickname,
          ...profile,
        });
      });

      peer.on("call", (call) => {
        console.log("Receiving call from:", call.peer);
        call.answer(stream);
        call.on("stream", (remoteStream) => {
          const remoteSocketId = call.peer.replace("stranger-live-", "");
          setRemoteStreams((prev) => new Map(prev).set(remoteSocketId, remoteStream));
        });
        callsRef.current.set(call.peer.replace("stranger-live-", ""), call);
      });

      peer.on("error", (err) => {
        console.error("Peer error:", err);
      });

    } catch (error) {
      console.error("Error joining room:", error);
    }
  };

  const sendMessage = (text: string) => {
    socketRef.current?.emit("send-message", { text });
  };

  const reportUser = (targetId: string, reason: string) => {
    socketRef.current?.emit("report-user", { targetId, reason });
  };

  const toggleMic = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        socketRef.current?.emit("update-status", { micEnabled: audioTrack.enabled });
      }
    }
  };

  const toggleCam = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        socketRef.current?.emit("update-status", { camEnabled: videoTrack.enabled });
      }
    }
  };

  return {
    localStream,
    remoteStreams,
    notifications,
    joinRoom,
    sendMessage,
    reportUser,
    toggleMic,
    toggleCam,
  };
}

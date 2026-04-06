import { create } from "zustand";

export interface User {
  id: string;
  peerId: string;
  nickname: string;
  country?: string;
  language?: string;
  gender?: string;
  interests?: string[];
  joinedAt: string;
  micEnabled: boolean;
  camEnabled: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  nickname: string;
  text: string;
  timestamp: string;
}

interface RoomState {
  currentUser: User | null;
  users: User[];
  messages: Message[];
  isJoined: boolean;
  setCurrentUser: (user: User | null) => void;
  setUsers: (users: User[]) => void;
  addUser: (user: User) => void;
  removeUser: (userId: string) => void;
  updateUserStatus: (userId: string, status: Partial<User>) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setIsJoined: (isJoined: boolean) => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  currentUser: null,
  users: [],
  messages: [],
  isJoined: false,
  setCurrentUser: (user) => set({ currentUser: user }),
  setUsers: (users) => set({ users }),
  addUser: (user) => set((state) => ({ users: [...state.users, user] })),
  removeUser: (userId) =>
    set((state) => ({ users: state.users.filter((u) => u.id !== userId) })),
  updateUserStatus: (userId, status) =>
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? { ...u, ...status } : u)),
    })),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setIsJoined: (isJoined) => set({ isJoined }),
}));

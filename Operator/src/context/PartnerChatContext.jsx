import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";

import socket from "../socket/socket";

const PartnerChatContext = createContext(null);

const MAX_CHATS = 3;

export function PartnerChatProvider({ children }) {
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);

  const [operator, setOperator] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);

  const [messageInputs, setMessageInputs] = useState({});
  const [isOnline, setIsOnline] = useState(false);
  const availabilityRef = useRef(false);
  const operatorTokenRef = useRef(localStorage.getItem("operatorToken"));

  // Socket connection and operator authentication
  useEffect(() => {
    const token = localStorage.getItem("operatorToken");
    const savedOperator = localStorage.getItem("operatorData");

    if (!token) {
      window.location.replace("/login");
      return;
    }

    let currentOperator = null;

    try {
      currentOperator = savedOperator ? JSON.parse(savedOperator) : null;
    } catch (error) {
      console.error("Invalid operator data:", error);
      localStorage.removeItem("operatorData");
    }

    if (!currentOperator?.id) {
      window.location.replace("/login");
      return;
    }

    setOperator(currentOperator);

    const handleConnect = () => {
      setSocketConnected(true);
      if (availabilityRef.current) {
        socket.emit("operatorOnline", {
          token: operatorTokenRef.current,
        });
      }
    };

    const handleDisconnect = () => {
      setSocketConnected(false);
    };

    const handleConnectError = (error) => {
      console.error("Socket connection error:", error.message);
      setSocketConnected(false);
    };

    const handleReady = (data) => {
      availabilityRef.current = true;
      setIsOnline(true);
      console.log("Operator online:", data);
    };

    const handleError = (error) => {
      availabilityRef.current = false;
      setIsOnline(false);
      console.error("Operator error:", error);
    };

    // New chat assigned by backend
    const handleNewChat = (data) => {
      console.log("NEW OPERATOR CHAT RECEIVED:", data);

      if (!data?.roomId || !data?.chatId || !data?.userId) {
        console.error("Invalid chat data:", data);
        return;
      }

      const userName = data.userName || "Guest User";

      const newChat = {
        id: data.roomId,
        roomId: data.roomId,
        chatId: data.chatId,
        userId: data.userId,
        name: userName,
        avatar: userName.charAt(0).toUpperCase(),
        messages: [],
        lastMessage: "New conversation",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        unread: 0,
      };

      setChats((prev) => {
        if (prev.some((chat) => chat.roomId === data.roomId)) {
          return prev;
        }

        if (prev.length >= MAX_CHATS) {
          console.warn("Maximum chat limit reached");
          return prev;
        }

        return [...prev, newChat];
      });

      setSelectedChatId(data.roomId);
    };

    // Receive messages
    const handleReceiveMessage = (data) => {
      const operatorId = currentOperator.id?.toString();
      const senderId = data.sender?.toString();

      const isOperatorMessage =
        data.senderModel === "Operator" && senderId === operatorId;

      const newMessage = {
        id: data._id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        sender: isOperatorMessage ? "partner" : "user",
        text: data.message || "",
        time: new Date(data.createdAt || Date.now()).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      const roomId = data.roomId;

      if (!roomId) {
        console.warn("Received message without roomId:", data);
        return;
      }

      setChats((prev) =>
        prev.map((chat) =>
          chat.roomId === roomId
            ? {
                ...chat,
                messages: [...(chat.messages || []), newMessage],
                lastMessage: newMessage.text,
                time: newMessage.time,
              }
            : chat,
        ),
      );
    };

    // User left chat
    const handleUserLeftChat = (data) => {
      const roomId = data.roomId;

      if (!roomId) {
        console.warn("Received userLeftChat without roomId:", data);
        return;
      }

      setChats((prev) => prev.filter((chat) => chat.roomId !== roomId));

      setMessageInputs((prev) => {
        const updated = { ...prev };
        delete updated[roomId];
        return updated;
      });

      setSelectedChatId((current) => (current === roomId ? null : current));
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("operatorReady", handleReady);
    socket.on("operatorError", handleError);
    socket.on("newOperatorChat", handleNewChat);
    socket.on("receiveMessage", handleReceiveMessage);
    socket.on("userLeftChat", handleUserLeftChat);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("operatorReady", handleReady);
      socket.off("operatorError", handleError);
      socket.off("newOperatorChat", handleNewChat);
      socket.off("receiveMessage", handleReceiveMessage);
      socket.off("userLeftChat", handleUserLeftChat);

      // Do not disconnect here.
      // Provider should stay mounted across dashboard routes.
    };
  }, []);

  // Send message
  const sendMessage = useCallback(
    (chatId) => {
      const text = messageInputs[chatId]?.trim();

      if (!text || !socket.connected) return;

      const chat = chats.find((item) => item.id === chatId);

      if (!chat || !operator?.id) return;

      socket.emit("sendMessage", {
        chatId: chat.chatId,
        roomId: chat.roomId,
        senderId: operator.id,
        receiverId: chat.userId,
        senderName: operator.name,
        message: text,
        messageType: "text",
      });

      setMessageInputs((prev) => ({
        ...prev,
        [chatId]: "",
      }));
    },
    [messageInputs, chats, operator],
  );

  // End chat
  const endChat = useCallback(
    (chatId) => {
      const chat = chats.find((item) => item.id === chatId);

      if (!chat) return;

      socket.emit("operatorEndChat", {
        roomId: chat.roomId,
      });

      const remaining = chats.filter((item) => item.id !== chatId);

      setChats(remaining);

      setMessageInputs((prev) => {
        const updated = { ...prev };
        delete updated[chatId];
        return updated;
      });

      setSelectedChatId((current) =>
        current === chatId ? remaining[0]?.id || null : current,
      );
    },
    [chats],
  );

  // Go online
  const goOnline = useCallback(() => {
    const token = operatorTokenRef.current;

    if (!token) return;

    if (!socket.connected) {
      socket.connect();
    }

    availabilityRef.current = true;
    setIsOnline(true);

    socket.emit("operatorOnline", { token });
  }, []);

  //Go offline
  const goOffline = useCallback(() => {
    availabilityRef.current = false;
    setIsOnline(false);

    socket.emit("operatorOffline");
  }, []);

  // Update message input
  const updateMessage = useCallback((chatId, value) => {
    setMessageInputs((prev) => ({
      ...prev,
      [chatId]: value,
    }));
  }, []);

  // Select chat
  const selectChat = useCallback((chatId) => {
    setSelectedChatId(chatId);
  }, []);

  const selectedChat = useMemo(
    () => chats.find((chat) => chat.id === selectedChatId) || chats[0] || null,
    [chats, selectedChatId],
  );

  const value = useMemo(
    () => ({
      chats,
      setChats,
      selectedChatId,
      setSelectedChatId,
      selectedChat,
      operator,
      socketConnected,
      messageInputs,
      isOnline,
      sendMessage,
      endChat,
      updateMessage,
      selectChat,
      socket,
      goOnline,
      goOffline,
    }),
    [
      chats,
      selectedChatId,
      selectedChat,
      operator,
      socketConnected,
      messageInputs,
      sendMessage,
      endChat,
      updateMessage,
      selectChat,
      goOnline,
      goOffline,
      isOnline,
    ],
  );

  return (
    <PartnerChatContext.Provider value={value}>
      {children}
    </PartnerChatContext.Provider>
  );
}

// Custom hook
export function usePartnerChat() {
  const context = useContext(PartnerChatContext);

  if (!context) {
    throw new Error("usePartnerChat must be used inside PartnerChatProvider");
  }

  return context;
}

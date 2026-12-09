const { Server } = require("socket.io");
const dotenv = require("dotenv");
const queues = require("./queue.js");
const ops = require("./operatorManager");
const jwt = require("jsonwebtoken");


const chatsNew = require("../models/chatsNew.model.js");
const Message = require("../models/message.model.js");
const Operator = require("../models/OperatorModel/operator.model.js");

const { setIO, onlineUsers } = require("./socketManager");

dotenv.config();

const FriendRequest = require("../models/FriendRequest.js");
const User = require("../models/user.model.js");

const waitingUsers = new Map();
const activeChats = new Map();
const lastPartnerMap = new Map();


// Helper function to emit queue updates to the admin dashboard
function emitQueueUpdate(io) {
  io.to("admin").emit("queueUpdate", {
    random: queues.random,
    male: queues.male,
    female: queues.female,
  });
}

module.exports = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL,
      credentials: true,
    },
  });

  io.emit("onlineUsers", io.engine.clientsCount);
  setIO(io);

  // ── HELPER 1: kisi socket ko SAARI queues (random + male + female) se remove karo
  function removeFromAllQueues(socketId) {
    for (const key of Object.keys(queues)) {
      const index = queues[key].findIndex((u) => u.socketId === socketId);
      if (index !== -1) queues[key].splice(index, 1);
    }

    //update queue sending to admin dashbaord
    emitQueueUpdate(io);
  }

  // ── HELPER 2: user ko queue me daalo aur 30s ka timeout set karo
  function enqueueWaiting(io, socket, data) {
    const entry = { socketId: socket.id, ...data };
    queues.random.push(entry);
    if (queues[data.gender]) queues[data.gender].push(entry);
    emitQueueUpdate(io);


    const isPaidChat = data.mode === "female" || data.mode === "male";
    const waitMs = isPaidChat ? 20000 : 30000;

    const timeout = setTimeout(async () => {
      removeFromAllQueues(socket.id);
      waitingUsers.delete(socket.id);

      /*  if (!isPaidChat) {
          return socket.emit("waitingOver")
        } */


      return socket.emit("waitingOver")




      // 20s me koi female nahi mili: operator fallback
      /*  const assigned = await assignToOperator(io, socket, data);
        if (!assigned) {
          // koi operator free nahi: pending list me daalo, 60s tak wait
          ops.pending.push(entry);
          const giveUp = setTimeout(() => {
            const i = ops.pending.findIndex((u) => u.socketId === socket.id);
            if (i !== -1) ops.pending.splice(i, 1);
            waitingUsers.delete(socket.id);
            socket.emit("waitingOver");
          }, 60000);
          waitingUsers.set(socket.id, { timeout: giveUp });
        } */
    }, waitMs);

    waitingUsers.set(socket.id, { timeout });
    socket.emit("waitingForMatch", { waiting: true });
  }

  // ── HELPER 3: mutual match check — candidate bhi mujhse match karna chahta ho
  function theyWantMe(candidate, myData) {
    return candidate.mode === "random" || candidate.mode === myData.gender;
  }

  async function assignToOperator(io, socket, data) {
    try {

      console.log("Trying to assign to operator:", data);
      const op = ops.getFreeOperator();
      if (!op) return false;

      const opSocket = io.sockets.sockets.get(op.socketId);

      if (!opSocket) {
        ops.removeOperator(op.operatorId);
        return false;
      }

      // Create operator chat
      const chat = await chatsNew.create({
        participants: [data.userId],
        operator: op.operatorId,
        chatType: "operator",
      });

      const roomId = chat._id.toString();

      socket.join(roomId);
      opSocket.join(roomId);

      op.activeCount++;

      ops.operatorRooms.set(roomId, {
        userSocketId: socket.id,
        operatorSocketId: opSocket.id,
        userId: data.userId.toString(),
        operatorId: op.operatorId.toString(),
      });

      activeChats.set(socket.id, {
        roomId,
        partnerSocketId: opSocket.id,
        operatorId: op.operatorId,
      });

      // Send matched event to user
      socket.emit("matched", {
        roomId,
        partnerName: op.displayName,
        partnerId: op.operatorId,
        chatId: chat._id.toString(),
        friendStatus: "none",
        friendRequestId: null,
      });

      // Send new chat to operator dashboard
      opSocket.emit("newOperatorChat", {
        roomId,
        chatId: chat._id.toString(),
        userId: data.userId.toString(),
        userName: data.partnerName || "Guest User",
      });

      console.log("Operator chat assigned:", roomId);
      return true;

    } catch (error) {
      console.log("assignToOperator error:", error);
      return false;
    }
  }

  // operator free hone par pending users ko assign karo
  async function drainPending(io) {
    while (ops.pending.length > 0) {
      const entry = ops.pending[0];
      const userSocket = io.sockets.sockets.get(entry.socketId);

      if (!userSocket) { ops.pending.shift(); continue; }   // user chala gaya
      if (!ops.getFreeOperator()) break;                     // koi free nahi

      ops.pending.shift();
      const w = waitingUsers.get(entry.socketId);
      if (w) { clearTimeout(w.timeout); waitingUsers.delete(entry.socketId); }

      await assignToOperator(io, userSocket, entry);
    }
  }

  // operator wali chat khatam hone par slot free karo
  async function releaseOperatorChat(io, roomId) {
    const info = ops.operatorRooms.get(roomId);
    if (!info) return;
    const op = ops.operators.get(info.operatorId);
    if (op) {
      op.activeCount = Math.max(0, op.activeCount - 1);
      io.to(op.socketId).emit("userLeftChat", { roomId });
    }
    ops.operatorRooms.delete(roomId);
    await drainPending(io);
  }

  // ── MAIN MATCHING FUNCTION
  async function tryMatch(io, socket, data) {
    console.log("🔎 Trying to match:", data);

    const searchQueue =
      data.mode === "random" ? queues.random : queues[data.mode];

    if (!searchQueue || searchQueue.length === 0) {
      enqueueWaiting(io, socket, data);
      return;
    }

    const lastPartnerId = lastPartnerMap.get(socket.id);

    const candidateIndex = searchQueue.findIndex((u) => {
      if (u.socketId === socket.id) return false;
      if (u.socketId === lastPartnerId) return false;
      return theyWantMe(u, data);
    });

    if (candidateIndex === -1) {
      enqueueWaiting(io, socket, data);
      return;
    }

    const partner = searchQueue[candidateIndex];

    removeFromAllQueues(partner.socketId);
    removeFromAllQueues(socket.id);

    const partnerUser = waitingUsers.get(partner.socketId);
    if (partnerUser) {
      clearTimeout(partnerUser.timeout);
      waitingUsers.delete(partner.socketId);
    }
    waitingUsers.delete(socket.id);

    const partnerSocket = io.sockets.sockets.get(partner.socketId);
    if (!partnerSocket) return;

    const chat = await chatsNew.create({
      participants: [data.userId, partner.userId],
      chatType: "random",
    });

    const roomId = chat._id.toString();
    socket.join(roomId);
    partnerSocket.join(roomId);

    const friendRequest = await FriendRequest.findOne({
      $or: [
        { sender: data.userId, receiver: partner.userId, status: "pending" },
        { sender: partner.userId, receiver: data.userId, status: "pending" },
      ],
    });

    const friend1Status = await getFriendStatus(data.userId, partner.userId);
    const friend2Status = await getFriendStatus(partner.userId, data.userId);

    socket.emit("matched", {
      roomId,
      partnerName: partner.partnerName,
      partnerId: partner.userId,
      chatId: chat._id,
      friendStatus: friend1Status,
      friendRequestId: friendRequest?._id || null,
    });

    partnerSocket.emit("matched", {
      roomId,
      partnerName: data.partnerName,
      partnerId: data.userId,
      chatId: chat._id,
      friendStatus: friend2Status,
      friendRequestId: friendRequest?._id || null,
    });

    activeChats.set(socket.id, { roomId, partnerSocketId: partner.socketId });
    activeChats.set(partner.socketId, { roomId, partnerSocketId: socket.id });

    lastPartnerMap.delete(socket.id);
    lastPartnerMap.delete(partner.socketId);
  }

  const getFriendStatus = async (userId, partnerId) => {
    const user = await User.findById(userId).select("friends");

    const isFriend = user?.friends?.some(
      (id) => id.toString() === partnerId.toString()
    );

    if (isFriend) return "friends";

    const request = await FriendRequest.findOne({
      $or: [
        { sender: userId, receiver: partnerId, status: "pending" },
        { sender: partnerId, receiver: userId, status: "pending" },
      ],
    });

    if (!request) return "none";

    if (request.sender.toString() === userId.toString()) {
      return "pending_sent";
    }
    return "pending_received";
  };

  io.on("connection", (socket) => {
    console.log("✅ User Connected");
    console.log("Socket ID:", socket.id);


    socket.on("joinAdminRoom", () => {
      socket.join("admin");
      emitQueueUpdate(io);

    })

    socket.on("registerUser", (userId) => {
      if (!userId) return;
      onlineUsers.set(userId, socket.id);
      io.emit("onlineStatusChanged", { userId, online: true });
    });

    socket.on("startChat", async (data) => {
      if (waitingUsers.has(socket.id)) {
        return socket.emit("alreadyWaiting");
      }

      if (["random", "male", "female"].includes(data.mode)) {
        await tryMatch(io, socket, data);
      }
    });

    socket.on("skipChat", async (data) => {
      const chat = activeChats.get(socket.id);

      if (chat) {
        socket.leave(chat.roomId);
        activeChats.delete(socket.id);

        lastPartnerMap.set(socket.id, chat.partnerSocketId);
        lastPartnerMap.set(chat.partnerSocketId, socket.id);

        const partnerSocket = io.sockets.sockets.get(chat.partnerSocketId);
        if (partnerSocket) {
          partnerSocket.leave(chat.roomId);
          activeChats.delete(chat.partnerSocketId);
          partnerSocket.emit("partnerSkipped");
          if (chat.operatorId) await releaseOperatorChat(io, chat.roomId);
        }
      }

      await tryMatch(io, socket, data);
    });

    socket.on("exitChat", async () => {
      const chat = activeChats.get(socket.id);

      if (chat) {
        socket.leave(chat.roomId);
        activeChats.delete(socket.id);

        const partnerSocket = io.sockets.sockets.get(chat.partnerSocketId);

        // NOTIFY PARTNER THAT USER HAS EXITED
        if (partnerSocket) {
          partnerSocket.leave(chat.roomId);
          activeChats.delete(chat.partnerSocketId);
          partnerSocket.emit("partnerSkipped");
          if (chat.operatorId) await releaseOperatorChat(io, chat.roomId);
        }

        // NOTIFY OPERATOR THAT USER HAS EXITED
        if (chat.operatorId) {
          io.to(chat.roomId).emit("userLeftChat", { roomId: chat.roomId, reason: "userExited" });
        }
      }

      removeFromAllQueues(socket.id);

      const waiting = waitingUsers.get(socket.id);
      if (waiting) clearTimeout(waiting.timeout);
      waitingUsers.delete(socket.id);
    });

    socket.on("disconnect", async () => {
      const chat = activeChats.get(socket.id);

      if (chat) {
        const partnerSocket = io.sockets.sockets.get(chat.partnerSocketId);
        if (partnerSocket) {
          partnerSocket.emit("partnerDisconnected");
        }
        activeChats.delete(socket.id);
        activeChats.delete(chat.partnerSocketId);
        if (chat.operatorId) await releaseOperatorChat(io, chat.roomId);
      }

      // agar ye socket operator ka tha
      const op = ops.getBySocket(socket.id);
      if (op) {
        for (const [roomId, info] of ops.operatorRooms.entries()) {
          if (info.operatorId === op.operatorId) {
            io.to(info.userSocketId).emit("partnerDisconnected");
            activeChats.delete(info.userSocketId);
            ops.operatorRooms.delete(roomId);
          }
        }
        ops.removeOperator(op.operatorId);
      }

      removeFromAllQueues(socket.id);

      const user = waitingUsers.get(socket.id);
      if (user) clearTimeout(user.timeout);
      waitingUsers.delete(socket.id);

      io.emit("onlineUsers", io.engine.clientsCount);

      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          io.emit("onlineStatusChanged", { userId, online: false });
          break;
        }
      }

      lastPartnerMap.delete(socket.id);
    });


    socket.on("sendMessage", async (data) => {
      try {
        const {
          chatId,
          roomId,
          message,
          messageType = "text",
          mediaUrl = null,
          snapId = null,
        } = data;

        if (!chatId || !roomId) return;

        // Verify socket is actually in this chat room
        if (!socket.rooms.has(roomId)) return;

        let senderId;
        let receiverId;
        let senderModel = "User";
        let receiverModel = "User";
        let senderName = data.senderName || "User";
        let senderProfilePicture = data.senderProfilePicture || null;

        // Check whether this is an operator chat
        const operatorRoom = ops.operatorRooms.get(roomId);

        if (operatorRoom) {
          // Verify chat ID matches room ID
          if (chatId.toString() !== roomId.toString()) return;

          const currentOperator = ops.getBySocket(socket.id);

          if (
            currentOperator &&
            currentOperator.operatorId === operatorRoom.operatorId
          ) {
            // Operator -> User
            senderId = operatorRoom.operatorId;
            receiverId = operatorRoom.userId;
            senderModel = "Operator";
            receiverModel = "User";
            senderName = currentOperator.displayName;
          } else if (socket.id === operatorRoom.userSocketId) {
            // User -> Operator
            senderId = operatorRoom.userId;
            receiverId = operatorRoom.operatorId;
            senderModel = "User";
            receiverModel = "Operator";
          } else {
            return;
          }
        } else {
          // Normal User -> User chat
          senderId = data.senderId;
          receiverId = data.receiverId;

          if (!senderId || !receiverId) return;
        }

        const newMessage = await Message.create({
          chat: chatId,
          sender: senderId,
          senderModel,
          receiver: receiverId,
          receiverModel,
          message: message || "null",
          delivered: true,
          messageType,
          mediaUrl,
          snapId,
        });

        const lastMessage =
          messageType === "text" ? message : `📎 ${messageType}`;

        const chatUpdate = {
          lastMessage,
          lastMessageAt: new Date(),
          lastMessageSenderType: senderModel,
        };

        if (senderModel === "Operator") {
          chatUpdate.lastMessageSender = null;
          chatUpdate.lastMessageOperator = senderId;
        } else {
          chatUpdate.lastMessageSender = senderId;
          chatUpdate.lastMessageOperator = null;
        }

        await chatsNew.findByIdAndUpdate(chatId, {
          $set: chatUpdate,
        });

        const messageObj = newMessage.toObject();

        io.to(roomId).emit("receiveMessage", {
          ...messageObj,
          sender: messageObj.sender.toString(),
          receiver: messageObj.receiver.toString(),
          senderModel,
          receiverModel,
          senderName,
          senderProfilePicture,
          snapId,
          roomId,
        });

      } catch (err) {
        console.log("sendMessage error:", err);
        socket.emit("messageError", {
          message: "Message could not be sent",
        });
      }
    });


    socket.on("sendFriendRequest", async (data) => {
      try {
        const existingRequest = await FriendRequest.findOne({
          sender: data.senderId,
          receiver: data.receiverId,
          status: "pending",
        });

        if (existingRequest) {
          socket.emit("friendRequestError", {
            message: "Friend request already sent",
          });
          return;
        }

        const request = await FriendRequest.create({
          sender: data.senderId,
          receiver: data.receiverId,
        });

        const populatedRequest = await request.populate(
          "sender",
          "name profilePicture"
        );

        socket.emit("friendRequestSent", {
          requestId: request._id,
          receiverId: data.receiverId,
        });

        const receiverSocketId = onlineUsers.get(data.receiverId.toString());

        if (receiverSocketId) {
          io.to(receiverSocketId).emit("newFriendRequest", populatedRequest);
        }
      } catch (err) {
        console.log("sendFriendRequest:", err);
        socket.emit("friendRequestError", {
          message: "Failed to send friend request",
        });
      }
    });

    socket.on("cancelMatch", () => {
      removeFromAllQueues(socket.id);

      const waiting = waitingUsers.get(socket.id);
      if (waiting) clearTimeout(waiting.timeout);
      waitingUsers.delete(socket.id);

      socket.emit("matchCancelled");
      console.log(`❌ User ${socket.id} cancelled matchmaking`);
    });

    socket.on("joinRoom", (chatId) => {
      socket.join(chatId);
    });



    socket.on("operatorOnline", async ({ token }) => {
      try {
        if (!token) {
          return socket.emit("operatorError", "Token required");
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Sirf operator token allow hoga
        if (decoded.type !== "operator") {
          return socket.emit("operatorError", "Not allowed");
        }

        // Operator collection se account find hoga
        const operator = await Operator.findById(decoded.id);

        if (!operator || !operator.isActive) {
          return socket.emit("operatorError", "Operator not found or disabled");
        }

        // Operator ko online register karo
        ops.addOperator({
          operatorId: operator._id.toString(),
          userId: operator._id,
          socketId: socket.id,
          displayName: operator.name,
          maxChats: operator.maxChats || 3,
        });

        socket.join("operators");

        socket.emit("operatorReady", {
          operatorId: operator._id,
          name: operator.name,
          maxChats: operator.maxChats || 3,
        });

        console.log(
          `Operator ${operator.name} online. Max chats: ${operator.maxChats}`
        );

        // Pending paid users assign karo
        await drainPending(io);

      } catch (error) {
        console.log("Operator online error:", error.message);
        socket.emit("operatorError", "Invalid token");
      }
    });



    socket.on("operatorOffline", async () => {
      const op = ops.getBySocket(socket.id);

      if (!op) return;

      for (const [roomId, info] of ops.operatorRooms.entries()) {
        if (info.operatorId === op.operatorId) {
          io.to(info.userSocketId).emit("partnerDisconnected");

          activeChats.delete(info.userSocketId);
          ops.operatorRooms.delete(roomId);
        }
      }

      ops.removeOperator(op.operatorId);

      console.log(`Operator ${op.displayName} offline`);
    });


    socket.on("operatorEndChat", async ({ roomId }) => {
      const info = ops.operatorRooms.get(roomId);
      if (!info) return;
      io.to(info.userSocketId).emit("partnerSkipped");
      activeChats.delete(info.userSocketId);
      await releaseOperatorChat(io, roomId);
    });


  });
};
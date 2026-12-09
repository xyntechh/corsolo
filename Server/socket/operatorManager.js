
const operators = new Map();
const pending = [];
const operatorRooms = new Map();

// Operator ko online register karna
function addOperator(op) {
  if (!op || !op.operatorId || !op.socketId) {
    throw new Error("operatorId and socketId are required");
  }

  const operatorId = op.operatorId.toString();

  // Database se maxChats lo; default 3
  const maxChats = Math.max(
    1,
    Number(op.maxChats) || 3
  );

  const existing = operators.get(operatorId);

  operators.set(operatorId, {
    ...op,
    operatorId,
    maxChats,
    activeCount: existing?.activeCount || 0,
  });

  return operators.get(operatorId);
}

// Operator ko offline/remove karna
function removeOperator(operatorId) {
  if (!operatorId) return;
  operators.delete(operatorId.toString());
}

// Socket ID se operator find karna
function getBySocket(socketId) {
  for (const op of operators.values()) {
    if (op.socketId === socketId) {
      return op;
    }
  }

  return null;
}

// Operator ID se operator find karna
function getOperator(operatorId) {
  return operators.get(operatorId.toString()) || null;
}

// Sabse kam active chats wale free operator ko select karna
function getFreeOperator() {
  let best = null;

  for (const op of operators.values()) {
    if (op.activeCount >= op.maxChats) continue;

    if (!best || op.activeCount < best.activeCount) {
      best = op;
    }
  }

  return best;
}

// Active chat count increase
function increaseActiveCount(operatorId) {
  const op = getOperator(operatorId);

  if (!op || op.activeCount >= op.maxChats) {
    return false;
  }

  op.activeCount++;
  return true;
}

// Active chat count decrease
function decreaseActiveCount(operatorId) {
  const op = getOperator(operatorId);

  if (!op) return false;

  op.activeCount = Math.max(0, op.activeCount - 1);
  return true;
}

module.exports = {
  operators,
  pending,
  operatorRooms,
  addOperator,
  removeOperator,
  getBySocket,
  getOperator,
  getFreeOperator,
  increaseActiveCount,
  decreaseActiveCount,
};

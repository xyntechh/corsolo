const express = require("express");
const router = express.Router();

const withdrawalController = require("../../controller/OperatorController/withrawal.controller");
const operatorAuth = require("../../middleware/operatorAuth");

router.post(
    "/withdrawal/create",
    operatorAuth,
    withdrawalController.createWithdrawalRequest
);

router.get(
    "/withdrawals",
    operatorAuth,
    withdrawalController.getWithdrawalRequests
);





module.exports = router;
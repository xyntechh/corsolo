const express = require("express");
const router = express.Router();

const operatorController = require("../../controller/OperatorController/operator.controller");
const operatorAuth = require("../../middleware/operatorAuth");

// public
router.post("/login", operatorController.login);

// protected
router.get("/me", operatorAuth, operatorController.getMe);
router.post("/create", operatorController.createOperator);
router.put(
    "/profile/update",
    operatorAuth,
    operatorController.updateOperatorProfile
);

module.exports = router;
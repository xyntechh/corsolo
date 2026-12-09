const Operator = require("../../models/OperatorModel/operator.model");
const Withdrawal = require("../../models/OperatorModel/withdrawal.model");
const mongoose = require("mongoose");


exports.createWithdrawalRequest = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const operatorId = req.operator._id;

        const {
            amount,
            paymentMethod,
            upiId,
            accountHolderName,
            accountNumber,
            ifscCode,
            bankName,
        } = req.body;

        // Validate amount
        const withdrawalAmount = Number(amount);

        if (
            amount === undefined ||
            amount === null ||
            amount === "" ||
            !Number.isFinite(withdrawalAmount) ||
            withdrawalAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid withdrawal amount.",
            });
        }

        // Minimum withdrawal amount
        if (withdrawalAmount < 100) {
            return res.status(400).json({
                success: false,
                message: "Minimum withdrawal amount is ₹100.",
            });
        }

        // Validate payment method
        if (!["UPI", "BANK"].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Payment method must be UPI or BANK.",
            });
        }

        // Validate UPI details
        if (paymentMethod === "UPI") {
            const validUpi = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(
                (upiId || "").trim()
            );

            if (!validUpi) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid UPI ID.",
                });
            }
        }

        // Validate bank details
        if (paymentMethod === "BANK") {
            if (
                !accountHolderName?.trim() ||
                !accountNumber?.trim() ||
                !bankName?.trim() ||
                !ifscCode?.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All bank details are required.",
                });
            }

            if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode.trim().toUpperCase())) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid IFSC code.",
                });
            }

            if (!/^[0-9]{9,18}$/.test(accountNumber.trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid bank account number.",
                });
            }
        }

        let withdrawalRequest;

        await session.withTransaction(async () => {
            // Atomically reserve wallet balance
            const operator = await Operator.findOneAndUpdate(
                {
                    _id: operatorId,
                    "wallet.availableBalance": { $gte: withdrawalAmount },
                },
                {
                    $inc: {
                        "wallet.availableBalance": -withdrawalAmount,
                        "wallet.pendingWithdrawal": withdrawalAmount,
                    },
                },
                {
                    new: true,
                    session,
                }
            );

            if (!operator) {
                throw new Error("INSUFFICIENT_BALANCE");
            }

            // Create withdrawal request
            const [request] = await Withdrawal.create(
                [
                    {
                        operatorId,
                        amount: withdrawalAmount,
                        paymentMethod,

                        upiId:
                            paymentMethod === "UPI"
                                ? upiId.trim()
                                : undefined,

                        accountHolderName:
                            paymentMethod === "BANK"
                                ? accountHolderName.trim()
                                : undefined,

                        accountNumber:
                            paymentMethod === "BANK"
                                ? accountNumber.trim()
                                : undefined,

                        ifscCode:
                            paymentMethod === "BANK"
                                ? ifscCode.trim().toUpperCase()
                                : undefined,

                        bankName:
                            paymentMethod === "BANK"
                                ? bankName.trim()
                                : undefined,

                        status: "PENDING",
                    },
                ],
                { session }
            );

            withdrawalRequest = request;
        });

        return res.status(201).json({
            success: true,
            message: "Withdrawal request submitted successfully.",
            withdrawalRequest,
        });

    } catch (error) {
        console.error("Create withdrawal error:", error);

        if (error.message === "INSUFFICIENT_BALANCE") {
            return res.status(400).json({
                success: false,
                message: "Insufficient wallet balance.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit withdrawal request.",
        });

    } finally {
        await session.endSession();
    }
};


exports.getWithdrawalRequests = async (req, res) => {
    try {
        const operatorId = req.operator._id;
        const statusFilter = (req.query.status || "all").toUpperCase();

        const allowedStatuses = [
            "ALL",
            "PENDING",
            "PROCESSING",
            "COMPLETED",
            "REJECTED",
        ];

        // Validate status filter
        if (!allowedStatuses.includes(statusFilter)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status filter.",
            });
        }

        // Build query
        const filter = { operatorId };

        if (statusFilter !== "ALL") {
            filter.status = statusFilter;
        }

        // Fetch withdrawal requests
        const withdrawalRequests = await Withdrawal.find(filter)
            .select("-accountNumber")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            totalRequests: withdrawalRequests.length,
            withdrawalRequests,
        });

    } catch (error) {
        console.error("Get withdrawal requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch withdrawal requests.",
        });
    }
};

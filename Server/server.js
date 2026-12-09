const express = require("express");
const connectDb = require("./config/db.js");
require("dotenv").config();
const userRoutes = require("./routes/user.route.js");
const cors = require("cors");
const http = require("http");
const initSocket = require("./socket/socket.js");
const prerender = require("prerender-node");
const razorpayRoutes = require("./routes/razorpayRoutes.js");
const bodyParser = require("body-parser");
const clinet = require("./routes/partner.Routes.js")
const refferal = require("./routes/refferal.Routes.js")
const chat = require("./routes/chats.Routes.js")
const path = require("path");
const cron = require('node-cron');
const fsp = require('fs/promises');
const Snap = require('./models/Snap.js');


//ADMIN DASHBOARD IMPORTING 

const dashboard = require("./routes/AdminRoutes/dashboard.Routes.js")
const adminAuth = require("./routes/AdminRoutes/adminAuth.routes.js")
const userDashboard = require("./routes/AdminRoutes/user.routes.js")
const partnerDashbord = require("./routes/AdminRoutes/partner.routes.js")
const paymentDashboard = require("./routes/AdminRoutes/payment.routes.js")
const EbookRoutes = require("./routes/AdminRoutes/eBook.routes.js")
const valentineRoutes = require("./routes/AdminRoutes/valentine.routes.js")
const mediaRoutes = require("./routes/AdminRoutes/media.routes.js")
const serverStatsRoutes = require("./routes/AdminRoutes/serverStats.route.js")
const snapRoutes = require("./routes/snaps.js")


//CASHFREE PAYMENT GATEWAY
const cashFreeRoutes = require("./routes/cashFree.Routes.js")


//OPERATOR ROUTES
const operatorRoutes = require("./routes/OperatorRoutes/operator.routes.js");
const withdrawalRoutes = require("./routes/OperatorRoutes/withdrawal.Routes.js")



const app = express();



//static folder for uploads
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

app.post("/api/payment",
  bodyParser.raw({ type: "application/json" })
);



cron.schedule('0 * * * *', async () => {
  const old = await Snap.find({
    $or: [{ viewed: true }, { expiresAt: { $lt: new Date() } }]
  });
  for (const s of old) await fsp.unlink(s.filePath).catch(() => { });
  await Snap.deleteMany({ _id: { $in: old.map(s => s._id) } });
});



/// JSON parser for others
app.use(express.json());

// Put middleware above routes
app.use(prerender);
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://corsolo.com",
    "https://www.corsolo.com",
    "https://corsolo-fawn.vercel.app",
    "http://localhost:5174"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  credentials: true
}));

// Fetching IP middleware
app.use((req, res, next) => {
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.connection?.socket?.remoteAddress;

  req.clientIP = ip;
  next();
});

connectDb();

const server = http.createServer(app);
initSocket(server);

app.use("/api/user", userRoutes);
app.use("/api/payment", razorpayRoutes);
app.use("/api/partner", clinet)
app.use("/api/refferal", refferal)
app.use("/api/cashfree", cashFreeRoutes)
app.use("/api/chat", chat)
app.use('/api/snaps', snapRoutes);


//Operator Routes
app.use("/api/operator", operatorRoutes);
app.use("/api/operator", withdrawalRoutes)



//ADMIN DASHBOARD
app.use("/api/admin", adminAuth)
app.use("/api/dashboard", dashboard)
app.use("/api/userDashboard", userDashboard)
app.use("/api/partnerDashboard", partnerDashbord)
app.use("/api/paymentDashboard", paymentDashboard)
app.use("/api/eBookDashboard", EbookRoutes)
app.use("/api/valentineDashboard", valentineRoutes)
app.use("/api/mediaDashboard", mediaRoutes)
app.use("/api/serverStats", serverStatsRoutes)





server.listen(5000, () => {
  console.log("Server running on port 5000");
});
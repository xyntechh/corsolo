import React from "react";
import { Routes, Route } from "react-router-dom";

import AdminMainDashboard from "./layouts/AdminMainDashboard";
import PartnerDashboard from "./Pages/PartnerDashboard";
import Login from "./pages/Login";
import Account from "./Pages/Account";
import Wallet from "./Pages/Wallet";
import Settings from "./Pages/Settings";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route path="/dashboard" element={<AdminMainDashboard />}>
        <Route index path="chats" element={<PartnerDashboard />} />
        <Route path="account" element={<Account />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;

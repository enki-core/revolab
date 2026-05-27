import { BrowserRouter, Routes, Route } from "react-router-dom";
import CyberDashboard from "../views/Dashboard";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CyberDashboard />} />
        <Route path="/:toolId" element={<CyberDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

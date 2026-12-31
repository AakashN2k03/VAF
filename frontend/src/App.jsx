import { useState } from "react";
import api from "./services/api.js";
import Login from "./pages/auth/Login";
import Dashboard from "./components/dashboard/Dashboard";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => sessionStorage.getItem("isLoggedIn") === "true",
  );

  const handleLoginSuccess = () => {
    // Always start from Dashboard after a fresh login
    localStorage.removeItem("activeMenu");

    sessionStorage.setItem("isLoggedIn", "true");
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      sessionStorage.removeItem("isLoggedIn");
      localStorage.removeItem("activeMenu");
      setIsLoggedIn(false);
    }
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return <Dashboard onLogout={handleLogout} />;
}

export default App;

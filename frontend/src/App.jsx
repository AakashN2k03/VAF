import { useState } from "react";
import api from "./services/api.js";
import Login from "./pages/auth/Login";
import Dashboard from "./components/dashboard/Dashboard";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => sessionStorage.getItem("isLoggedIn") === "true",
  );

  const [loggedInUser, setLoggedInUser] = useState(() => {
    const savedUser = sessionStorage.getItem("loggedInUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleLoginSuccess = (user) => {
    localStorage.removeItem("activeMenu");

    sessionStorage.setItem("isLoggedIn", "true");
    sessionStorage.setItem("loggedInUser", JSON.stringify(user));

    setLoggedInUser(user);
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      sessionStorage.removeItem("isLoggedIn");
      sessionStorage.removeItem("loggedInUser");
      localStorage.removeItem("activeMenu");

      setLoggedInUser(null);
      setIsLoggedIn(false);
    }
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return <Dashboard onLogout={handleLogout} loggedInUser={loggedInUser} />;
}

export default App;

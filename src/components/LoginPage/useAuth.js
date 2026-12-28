import { API_URL } from "./config";

function useAuth() {
  const login = async (email, password) => {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "Cannot reach the server");
    }
    return data; // the logged-in user, including their role
  };

  const logout = async () => {
    const response = await fetch(`${API_URL}/logout`, { method: "POST" });
    if (response.ok) {
      window.location.href = "/login";
    } else {
      alert("Could not log out. Please try again.");
    }
  };

  return { login, logout };
}

export default useAuth;

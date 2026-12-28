import { createContext, useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { API_URL } from "./config";

// A "context" shares the signed-in user with every component inside the page
const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);

// Wrap a page in this to require sign-in (and, optionally, a role)
function RequireAuth({ role, children }) {
  const [user, setUser] = useState(undefined); // undefined = still checking

  useEffect(() => {
    fetch(`${API_URL}/check-auth`)
      .then((response) => (response.ok ? response.json() : null))
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) return <p>Loading...</p>;
  if (user === null) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/fullhomepage" replace />;
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

export default RequireAuth;

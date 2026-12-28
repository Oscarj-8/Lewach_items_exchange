import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { API_URL } from "./config";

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
  return children;
}

export default RequireAuth;

import "./App.css";
import "./components/LandingPage/FullLandingPage.css";
import Logreg from "./components/LoginPage/Logreg";
import { Routes, Route } from "react-router-dom";
import index from "./components";
import FullHomepage from "./components/HomePage/FullHomepage";
import "./components/HomePage/FullHomepage";
import Modal from "react-modal";
import RequireAuth from "./components/LoginPage/RequireAuth";
import AdminPage from "./components/AdminPage/AdminPage";
import UserProfilePage from "./components/HomePage/UserProfilePage";
import TestPage from "./components/HomePage/TestPage";
import UserNotificationPage from "./components/HomePage/UserNotificationPage";
import UserMessagePage from "./components/HomePage/UserMessagePage";
import AdminDashboard from "./components/AdminPage/AdminDashboard";
import AdminDeliveryRequest from "./components/AdminPage/AdminDeliveryRequest";
import ManageAccount from "./components/AdminPage/ManageAccount";

Modal.setAppElement("#root");

function App() {
  return (
    <div className="root">
      {
        <Routes>
          <Route path="/" Component={index} />
          <Route path="/login" Component={Logreg} />
          <Route
            path="/fullhomepage"
            element={
              <RequireAuth>
                <FullHomepage />
              </RequireAuth>
            }
          />
          <Route
            path="/profilepage"
            element={
              <RequireAuth>
                <UserProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="/userMessage"
            element={
              <RequireAuth>
                <UserMessagePage />
              </RequireAuth>
            }
          />
          <Route
            path="/userNotification"
            element={
              <RequireAuth>
                <UserNotificationPage />
              </RequireAuth>
            }
          />
          <Route
            path="/adminDashboard"
            element={
              <RequireAuth role="admin">
                <AdminDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/adminDeliveryRequest"
            element={
              <RequireAuth role="admin">
                <AdminDeliveryRequest />
              </RequireAuth>
            }
          />
          <Route
            path="/manageAccount"
            element={
              <RequireAuth role="admin">
                <ManageAccount />
              </RequireAuth>
            }
          />
        </Routes>
      }
      {/* <UserMessagePage /> */}
      {/* <AdminPage /> */}
    </div>
  );
}

export default App;

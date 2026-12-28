import userProfile from "../../assets/images/userProfile.jpg";
import { useUser } from "../LoginPage/RequireAuth";

// The blue side panel on the profile page
function UserProfileSide() {
  const user = useUser(); // the signed-in user
  return (
    <section className="useProfile-section">
      <div className="userProfile-pic">
        <img src={userProfile} alt="user profile picture" />
      </div>
      <div className="userProfile-nameEmail">
        <h2>{user.firstname} {user.lastname}</h2>
        <span>{user.email}</span>
        <span>{user.username}</span>
      </div>
    </section>
  );
}

export default UserProfileSide;

import "./UserProfilePage.css";
import UserInformationSection from "./UserInformationSection";
import ItemGrid from "../Items/ItemGrid";
import UserProfileSide from "./UserProfileSide";

function UserProfilePage() {
  return (
    <div className="userProfile-root">
      <UserProfileSide />
      <main className="userProfile-main">
        <UserInformationSection />
        <div className="main-itemsList">
          <h2 className="mainItems-header">Uploaded items</h2>
          {/* Only your own items; open one to edit or delete it */}
          <ItemGrid query="mine=true" />
          <div className="userTransaction-sec">
            <h2>Transaction History</h2>
            <p>No trades yet.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default UserProfilePage;

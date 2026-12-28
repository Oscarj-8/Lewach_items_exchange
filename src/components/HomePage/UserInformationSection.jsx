import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLongArrowAltLeft } from "@fortawesome/free-solid-svg-icons";
import { useUser } from "../LoginPage/RequireAuth";

// Shows the details you gave when you registered
function UserInformationSection() {
  const user = useUser();

  return (
    <div className="userInfo-sec">
      <div className="userProfile-header">
        <span>
          <Link to="/fullhomepage"><FontAwesomeIcon icon={faLongArrowAltLeft} /> Go back to Home</Link>
        </span>
      </div>
      <div className="userProfile-mainSection">
        <div className="userProfile-infoSection">
          <div className="userInfo-1">
            <h2>Personal information</h2>
            <span>First name : {user.firstname}</span>
            <hr />
            <span>Last name : {user.lastname}</span>
            <hr />
            <span>Email : {user.email}</span>
          </div>
          <div className="userInfo-2">
            <h2>Address information</h2>
            <span>Region : {user.region}</span>
            <hr />
            <span>Subcity/Zone : {user.cityzone}</span>
            <hr />
            <span>Woreda : {user.subcityworeda}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserInformationSection;

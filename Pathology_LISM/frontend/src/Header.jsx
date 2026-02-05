import {
  CHeader,
  CContainer,
  CHeaderToggler,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CButton
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilMenu,
  cilUser,
  cilAccountLogout
} from "@coreui/icons";
import { useNavigate } from "react-router-dom";

const Header = ({ sidebarVisible, setSidebarVisible }) => {
  const navigate = useNavigate();
  const auth = JSON.parse(localStorage.getItem("auth"));
  const isLoggedIn = auth?.isLoggedIn;

  const userName = auth
    ? `${auth.firstName} ${auth.lastName}`
    : "";

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("");

  const handleLogout = () => {
    localStorage.removeItem("auth");
    navigate("/login");
  };

  return (
    <CHeader className="header">
      <CContainer fluid className="d-flex align-items-center">

        <CHeaderToggler
          onClick={() => setSidebarVisible(!sidebarVisible)}
        >
          <CIcon icon={cilMenu} size="lg" />
        </CHeaderToggler>

        <div className="ms-auto">
          {isLoggedIn ? (
            <CDropdown alignment="end">
              <CDropdownToggle className="profile-toggle">
                <div className="profile-avatar">{initials}</div>
              </CDropdownToggle>

              <CDropdownMenu>
                <CDropdownItem onClick={() => navigate("/profile")}>
                  <CIcon icon={cilUser} className="me-2" />
                  Profile
                </CDropdownItem>

                <CDropdownItem onClick={handleLogout}>
                  <CIcon icon={cilAccountLogout} className="me-2" />
                  Logout
                </CDropdownItem>
              </CDropdownMenu>
            </CDropdown>
          ) : (
            <CButton color="primary" onClick={() => navigate("/login")}>
              Login
            </CButton>
          )}
        </div>
      </CContainer>
    </CHeader>
  );
};

export default Header;

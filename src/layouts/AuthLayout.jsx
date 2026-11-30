import useAuthContext from "../context/AuthContext";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import SidebarLarge from "../components/SidebarLarge";
import SidebarSmall from "../components/SidebarSmall";
import { useEffect } from "react";

const AuthLayout = () => {
  const { user, setSidebarVisible, sidebarVisible, isLoading, activeCase, fetchActiveCase } =
    useAuthContext();

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !isLoading) {
      if (user.cms_role === "auditor" && !location.pathname.startsWith("/cms/")) {
        navigate("/cms/cases", { replace: true });
        return;
      }
      if (!activeCase) {
        fetchActiveCase().then((caseData) => {
          if (!caseData && location.pathname !== "/cms/cases" && !location.pathname.startsWith("/cms/")) {
            navigate("/cms/cases", { replace: true });
          }
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isLoading]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
        <Loader />
      </div>
    );
  }

  // Allow access to the password reset page even if the user is not authenticated
  if (!user && location.pathname.startsWith("/password-reset")) {
    return <Outlet />;
  }

  const hideSidebar =
    location.pathname.startsWith("/subscription") ||
    location.pathname.startsWith("/results") ||
    location.pathname.startsWith("/corporate-results") ||
    location.pathname.startsWith("/upgrade") ||
    location.pathname.startsWith("/verification-results") ||
    location.pathname.startsWith("/social-results") ||
    location.pathname.startsWith("/analyst-data");

  return user ? (
    <>
      {!hideSidebar && (
        <>
          {/* Mobile Sidebar - Only visible when sidebarVisible is true */}
          {sidebarVisible && (
            <div className="block md:hidden fixed inset-0 bg-black/50 z-50">
              <SidebarSmall />
            </div>
          )}

          {/* Desktop Sidebar - Always visible on md+ screens */}
          <div className="hidden md:block">
            <SidebarLarge />
          </div>
        </>
      )}
      <Outlet />
    </>
  ) : (
    <>
      <Navigate to="/login" replace />
    </>
  );
};

export default AuthLayout;

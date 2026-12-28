import { Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import AuthLayout from "./layouts/AuthLayout";
import GuestLayout from "./layouts/GuestLayout";
import ResetPassword from "./pages/ResetPassword";
import Results from "./pages/Results";
import useAuthContext from "./context/AuthContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ParticlesComponent from "./layouts/ParticlesComponent";
import Subscription from "./pages/Subscription";
import About from "./pages/About";
import ContactUs from "./pages/ContactUs";
import Main from "./pages/Main";
import Privacy from "./pages/Privacy";
import { AnimatePresence, motion } from "framer-motion";
import PageTransition from "./components/PageTransition";
import RefundPolicy from "./pages/RefundPolicy";
import TermsConditions from "./pages/TermsConditions";
import Pricing from "./pages/Pricing";
import NotFound from "./pages/NotFound";
import LeakDataFinder from "./pages/LeakDataFinder";
import CorporateFinder from "./pages/CorporateFinder";
import CorporateResults from "./pages/CorporateResults";
import VerificationFinder from "./pages/VerificationFinder";
import VerificationResults from "./pages/VerificationResults";
import LiveOnlyRoute from "./components/LiveOnlyRoute";
import Upgrade from "./pages/Upgrade";
import OtpVerification from "./pages/OtpVerification";
import DeviceBlocked from "./pages/DeviceBlocked";
import DeviceApprovalRequest from "./pages/DeviceApprovalRequest";
import DeviceAlertPopup from "./components/DeviceAlertPopup";
import DeviceGate from "./components/DeviceGate";
import SocialIntel from "./pages/SocialIntel";
import SocialResults from "./pages/SocialResults";
import VehicleFinder from "./pages/VehicleFinder";
import VehicleResults from "./pages/VehicleResults";
import AnalystData from "./pages/AnalystData";
import AnalystResultView from "./pages/AnalystResultView";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminUserDetail from "./pages/admin/AdminUserDetail";
import AdminQueries from "./pages/admin/AdminQueries";
import AdminLogs from "./pages/admin/AdminLogs";
import AdminDevices from "./pages/admin/AdminDevices";
import AdminOffices from "./pages/admin/AdminOffices";
import CmsLayout from "./layouts/CmsLayout";
import Cases from "./pages/cms/Cases";
import CasesList from "./pages/cms/CasesList";
import CaseDetail from "./pages/cms/CaseDetail";
import { adminUrl } from "./utils/adminPath";

function App() {
  const { sidebarVisible, setSidebarVisible, user, isLoading } =
    useAuthContext();
  const showSidebarPaths = [
    "/dashboard",
    "/leak-data-finder",
    "/corporate",
    "/verification-id",
    "/social-intel",
    "/vehicle-intel",
  ];
  const location = useLocation();
  const showSidebar = showSidebarPaths.includes(location.pathname);
  const openMenu = () => {
    setSidebarVisible(!sidebarVisible);
  };

  return (
    <>
      <ToastContainer />
      {user?.is_admin && <DeviceAlertPopup />}
      <div className="relative flex flex-col min-h-screen w-full">
        <ParticlesComponent id="particle-background" />
        <div
          className={`absolute top-4 left-4 z-[9999] md:hidden ${
            !sidebarVisible && showSidebar ? "" : "hidden"
          }`}
        >
          <button
            onClick={openMenu}
            className="hover:bg-gray-800 text-white hover:text-lime-200 rounded-md p-1 focus:outline-none text-2xl"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-menu"
            >
              <line x1="4" x2="20" y1="12" y2="12"></line>
              <line x1="4" x2="20" y1="6" y2="6"></line>
              <line x1="4" x2="20" y1="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <DeviceGate>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Protected routes */}
            <Route element={<AuthLayout />}>
              <Route path="/dashboard" element={<Home />} />
              {/* <Route path="/subscription" element={<Subscription />} /> */}
              <Route path="/results" element={<Results />} />
              <Route path="/results/:publicId" element={<Results />} />
              <Route path="/social-results" element={<SocialResults />} />
              <Route
                path="/social-results/:publicId"
                element={
                  <LiveOnlyRoute>
                    <SocialResults />
                  </LiveOnlyRoute>
                }
              />
              <Route path="/analyst-data" element={<AnalystData />} />
              <Route path="/analyst-data/results/:publicId" element={<AnalystResultView />} />
              <Route path="/leak-data-finder" element={<LeakDataFinder />} />
              <Route
                path="/corporate"
                element={
                  <LiveOnlyRoute>
                    <CorporateFinder />
                  </LiveOnlyRoute>
                }
              />
              <Route
                path="/verification-id"
                element={
                  <LiveOnlyRoute>
                    <VerificationFinder />
                  </LiveOnlyRoute>
                }
              />
              <Route
                path="/corporate-results"
                element={
                  <LiveOnlyRoute>
                    <CorporateResults />
                  </LiveOnlyRoute>
                }
              />
              <Route
                path="/verification-results"
                element={
                  <LiveOnlyRoute>
                    <VerificationResults />
                  </LiveOnlyRoute>
                }
              />
              <Route path="/upgrade" element={<Upgrade />} />
              <Route
                path="/social-intel"
                element={
                  <LiveOnlyRoute>
                    <SocialIntel />
                  </LiveOnlyRoute>
                }
              />
              <Route
                path="/vehicle-intel"
                element={
                  <LiveOnlyRoute>
                    <VehicleFinder />
                  </LiveOnlyRoute>
                }
              />
              <Route
                path="/vehicle-results"
                element={
                  <LiveOnlyRoute>
                    <VehicleResults />
                  </LiveOnlyRoute>
                }
              />
            </Route>
            <Route path="/otp-verification" element={<OtpVerification />} />
            <Route path="/device-blocked" element={<DeviceBlocked />} />
            <Route path="/device-pending" element={<DeviceApprovalRequest />} />
            {/* Guest routes */}
            <Route element={<GuestLayout />}>
              <Route
                path="/login"
                element={
                  <PageTransition>
                    <Login />
                  </PageTransition>
                }
              />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route
                path="/password-reset/:token"
                element={<ResetPassword />}
              />
              <Route
                path="/"
                element={
                  <PageTransition>
                    {/* <Main /> */}
                    <Login />
                  </PageTransition>
                }
              />
              <Route
                path="/about"
                element={
                  <PageTransition>
                    <About />
                  </PageTransition>
                }
              />
              <Route
                path="/contact-us"
                element={
                  <PageTransition>
                    <ContactUs />
                  </PageTransition>
                }
              />
              <Route
                path="/privacy"
                element={
                  <PageTransition>
                    <Privacy />
                  </PageTransition>
                }
              />
              {/* <Route path="/pricing" element={<Pricing />} /> */}
              <Route path="/refund-policy" element={<RefundPolicy />} />
              <Route path="/terms-conditions" element={<TermsConditions />} />
            </Route>
            {/* Admin routes */}
            <Route element={<AdminLayout />}>
              <Route path={adminUrl()} element={<AdminDashboard />} />
              <Route path={adminUrl("/users")} element={<AdminUsers />} />
              <Route path={adminUrl("/users/:id")} element={<AdminUserDetail />} />
              <Route path={adminUrl("/queries")} element={<AdminQueries />} />
              <Route path={adminUrl("/logs")} element={<AdminLogs />} />
              <Route path={adminUrl("/devices")} element={<AdminDevices />} />
              <Route path={adminUrl("/offices")} element={<AdminOffices />} />
            </Route>

            {/* CMS routes */}
            <Route element={<CmsLayout />}>
              <Route path="/cms/cases" element={<Cases />} />
              <Route path="/cms/cases/:id" element={<CaseDetail />} />
              <Route path="/cms/my-cases" element={<CasesList />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
        </DeviceGate>
      </div>
    </>
  );
}

export default App;

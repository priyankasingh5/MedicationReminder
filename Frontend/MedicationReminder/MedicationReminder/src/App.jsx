// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useApp } from "./context/AppContext.jsx";

import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

import AppLayout from "./components/layout/AppLayout.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import MedicationsPage from "./pages/MedicationsPage.jsx";
import CalendarPage from "./pages/CalendarPage.jsx";
import HealthTrackingPage from "./pages/HealthTrackingPage.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";
import RefillPage from "./pages/RefillPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import RemindersPage from "./pages/RemindersPage.jsx";

function PrivateRoute({ children }) {
  const { user } = useApp();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default → Go to /app */}
        <Route path="/" element={<Navigate to="/app" replace />} />

        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes with AppLayout */}
        <Route
          path="/app"
          element={
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          }
        >
          {/* /app */}
          <Route index element={<DashboardPage />} />

          {/* /app/... */}
          <Route path="medications" element={<MedicationsPage />} />
          <Route path="reminders" element={<RemindersPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="health" element={<HealthTrackingPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="refill" element={<RefillPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Unknown route → /app */}
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </BrowserRouter>
  );
}




// import {  BrowserRouter,Routes, Route, Navigate } from "react-router-dom";
// import { useApp } from "./context/AppContext.jsx";
// import LoginPage from "./pages/LoginPage.jsx";
// import RegisterPage from "./pages/RegisterPage.jsx";
// import AppLayout from "./components/layout/AppLayout.jsx";
// import DashboardPage from "./pages/DashboardPage.jsx";
// import MedicationsPage from "./pages/MedicationsPage.jsx";
// import CalendarPage from "./pages/CalendarPage.jsx";
// import HealthTrackingPage from "./pages/HealthTrackingPage.jsx";
// import HistoryPage from "./pages/HistoryPage.jsx";
// import RefillPage from "./pages/RefillPage.jsx";
// import ProfilePage from "./pages/ProfilePage.jsx";
// import SettingsPage from "./pages/SettingsPage.jsx";
// import RemindersPage from "./pages/RemindersPage.jsx";

// function PrivateRoute({ children }) {
//   const { user } = useApp();
//   return user ? children : <Navigate to="/login" replace />;
// }

// export default function App() {
//   return (
//     <Routes>

//       {/* Default → Go to app dashboard */}
//       <Route path="/" element={<Navigate to="/app" replace />} />

//       {/* Public routes */}
//       <Route path="/login" element={<LoginPage />} />
//       <Route path="/register" element={<RegisterPage />} />

//       {/* Protected routes with Layout */}
//       <Route
//         path="/app"
//         element={
//           <PrivateRoute>
//             <AppLayout />
//           </PrivateRoute>
//         }
//       >
//         <Route index element={<DashboardPage />} />
//         <Route path="medications" element={<MedicationsPage />} />
//         <Route path="reminders" element={<RemindersPage />} />
//         <Route path="calendar" element={<CalendarPage />} />
//         <Route path="health" element={<HealthTrackingPage />} />
//         <Route path="history" element={<HistoryPage />} />
//         <Route path="refill" element={<RefillPage />} />
//         <Route path="profile" element={<ProfilePage />} />
//         <Route path="settings" element={<SettingsPage />} />
//       </Route>

//       {/* Fallback unknown route */}
//       <Route path="*" element={<Navigate to="/app" replace />} />
//     </Routes>
//   );
// }

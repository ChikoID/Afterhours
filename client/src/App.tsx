import { Routes, Route } from "react-router";

import MainLayout from "@/layouts/MainLayout";

import LandingPage from "@/pages/LandingPage";
import WorldPage from "@/pages/WorldPage";
import LocationPage from "@/pages/LocationPage";
import NotFoundPage from "@/pages/NotFoundPage";
import MatrixLabPage from "@/pages/MatrixLabPage";
import ProfilePage from "@/pages/ProfilePage";
import QuietRoomPage from "@/pages/QuietRoomPage";
import HeartbreakCafePage from "@/pages/HeartbreakCafePage";
import MidnightSquarePage from "@/pages/MidnightSquarePage";
import PersonalRoomPage from "@/pages/PersonalRoomPage";
import MatrixDashboardPage from "@/pages/MatrixDashboardPage";

import { locations } from "@/config/locations";

import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";

import LanternLakePage from "@/pages/LanternLakePage";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GuestRoute } from "@/components/auth/GuestRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/world" element={<WorldPage />} />

          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/matrix-dashboard" element={<MatrixDashboardPage />} />

          <Route
            path="/world/quiet-room/sanctuary"
            element={<PersonalRoomPage />}
          />

          {locations.map((location) => (
            <Route
              key={location.path}
              path={location.path}
              element={
                location.path === "/world/quiet-room" ? (
                  <QuietRoomPage />
                ) : location.path === "/world/lantern-lake" ? (
                  <LanternLakePage />
                ) : location.path === "/world/heartbreak-cafe" ? (
                  <HeartbreakCafePage />
                ) : location.path === "/world/midnight-square" ? (
                  <MidnightSquarePage />
                ) : (
                  <LocationPage location={location} />
                )
              }
            />
          ))}

          {import.meta.env.DEV && (
            <Route path="/matrix-lab" element={<MatrixLabPage />} />
          )}
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

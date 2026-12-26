import { Routes, Route } from "react-router";

import MainLayout from "@/layouts/MainLayout";

import LandingPage from "@/pages/LandingPage";
import WorldPage from "@/pages/WorldPage";
import LocationPage from "@/pages/LocationPage";
import NotFoundPage from "@/pages/NotFoundPage";
import MatrixLabPage from "@/pages/MatrixLabPage";
import ProfilePage from "@/pages/ProfilePage";
import QuietRoomPage from "@/pages/QuietRoomPage";

import { locations } from "@/config/locations";

import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

import { GuestRoute } from "@/components/auth/GuestRoute";

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />

      {/* Guest Routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/world" element={<WorldPage />} />

          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/world/quiet-room" element={<QuietRoomPage />} />

          {locations.map((location) => (
            <Route
              key={location.path}
              path={location.path}
              element={
                location.path === "/world/quiet-room" ? (
                  <QuietRoomPage />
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

      {/* Pertahankan Not Found Route */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

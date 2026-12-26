import { Routes, Route } from "react-router";

import MainLayout from "@/layouts/MainLayout";

import LandingPage from "@/pages/LandingPage";
import WorldPage from "@/pages/WorldPage";
import LocationPage from "@/pages/LocationPage";
import NotFoundPage from "@/pages/NotFoundPage";
import MatrixLabPage from "@/pages/MatrixLabPage";
import ProfilePage from "@/pages/ProfilePage";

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

          {locations.map((location) => (
            <Route
              key={location.id}
              path={location.path}
              element={<LocationPage location={location} />}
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

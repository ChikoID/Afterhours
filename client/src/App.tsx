import { Routes, Route } from "react-router";

import MainLayout from "@/layouts/MainLayout";

import LandingPage from "@/pages/LandingPage";
import WorldPage from "@/pages/WorldPage";
import LocationPage from "@/pages/LocationPage";
import NotFoundPage from "@/pages/NotFoundPage";
import MatrixLabPage from "@/pages/MatrixLabPage";
import ProfilePage from "@/pages/ProfilePage";

import { locations } from "@/config/locations";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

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

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

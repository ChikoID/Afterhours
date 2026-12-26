import { Routes, Route } from "react-router";

import MainLayout from "./layouts/MainLayout";

import LandingPage from "./pages/LandingPage";
import WorldPage from "./pages/WorldPage";
import LocationPage from "./pages/LocationPage";
import NotFoundPage from "./pages/NotFoundPage";

import { locations } from "./config/locations";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<LandingPage />} />

        <Route path="/world" element={<WorldPage />} />

        {locations.map((location) => (
          <Route
            key={location.id}
            path={location.path}
            element={<LocationPage location={location} />}
          />
        ))}

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

import {
  Route,
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
} from "react-router";
import { lazy } from "react";
import { MotionConfig } from "motion/react";
import MainLayout from "@/layouts/MainLayout";
import LandingPage from "@/pages/LandingPage";
import NotFoundPage from "@/pages/NotFoundPage";
import { locations } from "@/config/locations";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GuestRoute } from "@/components/auth/GuestRoute";

const CommonsPage = lazy(() => import("@/pages/CommonsPage"));
const WorldPage = lazy(() => import("@/pages/WorldPage"));
const LocationPage = lazy(() => import("@/pages/LocationPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const QuietRoomPage = lazy(() => import("@/pages/QuietRoomPage"));
const LanternLakePage = lazy(() => import("@/pages/LanternLakePage"));
const HeartbreakCafePage = lazy(() => import("@/pages/HeartbreakCafePage"));
const MidnightSquarePage = lazy(() => import("@/pages/MidnightSquarePage"));
const PersonalRoomPage = lazy(() => import("@/pages/PersonalRoomPage"));
const MatrixDashboardPage = lazy(() => import("@/pages/MatrixDashboardPage"));
const MatrixLabPage = lazy(() => import("@/pages/MatrixLabPage"));
const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<LandingPage />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/world" element={<WorldPage />} />
          <Route path="/world/commons" element={<CommonsPage />} />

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
    </>,
  ),
);

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  );
}

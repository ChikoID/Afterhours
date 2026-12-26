import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { MemoryRouter, Route, Routes } from "react-router";

import { AuthProvider } from "@/contexts/AuthProvider";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GuestRoute } from "@/components/auth/GuestRoute";
import { NavbarAuth } from "@/components/layout/NavbarAuth";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import { useAuth } from "@/hooks/useAuth";
import { ApiRequestError } from "@/services/api";
import { authService } from "@/services/auth.service";
import type { AuthUser } from "@/types/auth";

vi.mock("@/services/auth.service", () => ({
  authService: {
    getCurrentUser: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

const TEST_USER: AuthUser = {
  id: 1,
  username: "midnight_soul",
  avatar: "cat",
};

function TestWorld() {
  const { updateUser } = useAuth();

  return (
    <main>
      <NavbarAuth />

      <h1>Virtual World</h1>

      <button
        type="button"
        onClick={() =>
          updateUser({
            ...TEST_USER,
            username: "new_midnight",
            avatar: "fox",
          })
        }
      >
        Change test profile
      </button>
    </main>
  );
}

function renderRoutes(path = "/world") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />

            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/world" element={<TestWorld />} />

            <Route path="/profile" element={<h1>User Profile</h1>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();

  vi.mocked(authService.getCurrentUser).mockRejectedValue(
    new ApiRequestError("Unauthorized", 401, "UNAUTHORIZED"),
  );
});

describe("Authentication Routing", () => {
  it("mengalihkan guest menuju login", async () => {
    renderRoutes("/world");

    expect(
      await screen.findByRole("heading", {
        name: "Welcome back.",
      }),
    ).toBeInTheDocument();
  });

  it("mengizinkan pengguna dengan session valid", async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue({
      user: TEST_USER,
    });

    renderRoutes("/world");

    expect(
      await screen.findByRole("heading", {
        name: "Virtual World",
      }),
    ).toBeInTheDocument();
  });

  it("mengalihkan pengguna aktif dari halaman login", async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue({
      user: TEST_USER,
    });

    renderRoutes("/login");

    expect(
      await screen.findByRole("heading", {
        name: "Virtual World",
      }),
    ).toBeInTheDocument();
  });

  it("mengembalikan pengguna ke halaman tujuan setelah login", async () => {
    const user = userEvent.setup();

    vi.mocked(authService.login).mockResolvedValue({
      user: TEST_USER,
    });

    renderRoutes("/profile");

    await user.type(await screen.findByLabelText("Username"), "midnight_soul");

    await user.type(
      screen.getByLabelText("Password", {
        exact: true,
      }),
      "testing-only-password",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Enter the night",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "User Profile",
      }),
    ).toBeInTheDocument();
  });

  it("menampilkan error ketika backend tidak tersedia dan mendukung retry", async () => {
    const user = userEvent.setup();

    vi.mocked(authService.getCurrentUser).mockRejectedValueOnce(
      new Error("Network error"),
    );

    renderRoutes("/world");

    expect(
      await screen.findByRole("heading", {
        name: "Connection unavailable",
      }),
    ).toBeInTheDocument();

    vi.mocked(authService.getCurrentUser).mockResolvedValue({
      user: TEST_USER,
    });

    await user.click(
      screen.getByRole("button", {
        name: "Try again",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Virtual World",
      }),
    ).toBeInTheDocument();
  });

  it("menyinkronkan perubahan profil ke navbar", async () => {
    const user = userEvent.setup();

    vi.mocked(authService.getCurrentUser).mockResolvedValue({
      user: TEST_USER,
    });

    renderRoutes("/world");

    expect(await screen.findByText("midnight_soul")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Change test profile",
      }),
    );

    expect(screen.getByText("new_midnight")).toBeInTheDocument();

    expect(
      screen.getByRole("img", {
        name: "Maple avatar",
      }),
    ).toBeInTheDocument();
  });

  it("mengalihkan pengguna ke login setelah logout", async () => {
    const user = userEvent.setup();

    vi.mocked(authService.getCurrentUser).mockResolvedValue({
      user: TEST_USER,
    });

    vi.mocked(authService.logout).mockResolvedValue(null);

    renderRoutes("/world");

    await user.click(
      await screen.findByRole("button", {
        name: "Sign out",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Welcome back.",
      }),
    ).toBeInTheDocument();

    expect(authService.logout).toHaveBeenCalledTimes(1);
  });
});

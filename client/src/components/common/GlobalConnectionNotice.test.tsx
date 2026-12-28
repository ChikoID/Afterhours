import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { useNetworkStatus } from "@/hooks/useNetworkStatus";

import GlobalConnectionNotice from "@/components/common/GlobalConnectionNotice";

vi.mock("@/hooks/useNetworkStatus", () => ({
  useNetworkStatus: vi.fn(),
}));

vi.mock("@/services/socket", () => ({
  socket: {
    active: false,
    connect: vi.fn(),
  },
}));

describe("GlobalConnectionNotice", () => {
  beforeEach(() => {
    vi.mocked(useNetworkStatus).mockReturnValue(true);
  });

  it("hides the notice when connected", () => {
    render(<GlobalConnectionNotice status="connected" />);

    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows a warning after socket disconnection", () => {
    render(<GlobalConnectionNotice status="disconnected" />);

    expect(screen.getByRole("status").textContent).toContain(
      "Realtime connection interrupted",
    );
  });

  it("prioritizes the offline warning", () => {
    vi.mocked(useNetworkStatus).mockReturnValue(false);

    render(<GlobalConnectionNotice status="connected" />);

    expect(screen.getByRole("status").textContent).toContain(
      "You are currently offline",
    );
  });
});

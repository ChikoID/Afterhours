// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { readLanguage, storageKey, translations } from "@/i18n/translation";
import { ApiRequestError } from "@/services/api";
import { feedbackKey } from "@/i18n/errors";
import { id, en, type Key } from "@/i18n/dictionary";

it("keeps both dictionaries complete and preserves interpolation variables", () => {
  const variables = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  expect(Object.keys(en).sort()).toEqual(Object.keys(id).sort());
  for (const key of Object.keys(id) as Key[]) {
    expect(id[key].trim()).toBeTruthy();
    expect(en[key].trim()).toBeTruthy();
    expect(variables(en[key])).toEqual(variables(id[key]));
    expect(id[key] + en[key]).not.toContain("\u2014");
  }
  expect(translations.id.label("Unable to calculate transition.")).toBe("Gagal menghitung transisi.");
  expect(translations.en.t("{count} of {total} lanterns", { count: 2, total: 5 })).toBe("2 of 5 lanterns");
});

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    login: async () => { throw new ApiRequestError("private", 401, "INVALID_CREDENTIALS"); },
  }),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.lang = "id";
});

function loginPage() {
  return render(<LanguageProvider><MemoryRouter><LoginPage /></MemoryRouter></LanguageProvider>);
}

it("uses an eight-character minimum for registration in both languages", () => {
  render(<LanguageProvider><MemoryRouter><RegisterPage /></MemoryRouter></LanguageProvider>);
  const password = screen.getByPlaceholderText("Masukkan kata sandi") as HTMLInputElement;
  expect(password.minLength).toBe(8);
  const confirmation = screen.getByPlaceholderText<HTMLInputElement>("Ulangi kata sandi");
  expect(confirmation.minLength).toBe(8);
  fireEvent.change(screen.getByRole("textbox"), {target: {value: "traveler"}});
  fireEvent.change(password, {target: {value: "abcd123"}});
  fireEvent.submit(password.form!);
  expect(screen.getByRole("alert").textContent).toContain("8–128 karakter");
  fireEvent.click(screen.getByRole("button", {name: "English"}));
  expect(screen.getByRole("alert").textContent).toContain("8–128 characters");
  fireEvent.change(password, {target: {value: "abcd1234"}});
  fireEvent.submit(password.form!);
  expect(screen.getByRole("alert").textContent).toBe("Passwords do not match.");
});

it("defaults to Indonesian, persists English and preserves form state and validation", () => {
  const view = loginPage();
  expect(document.documentElement.lang).toBe("id");
  expect(screen.getByRole("button", {name: "Bahasa Indonesia", pressed: true})).toBeTruthy();
  const username = screen.getByRole("textbox") as HTMLInputElement;
  fireEvent.change(username, {target: {value: "a"}});
  fireEvent.submit(username.form!);
  expect(screen.getByRole("alert").textContent).toContain("Nama pengguna");
  fireEvent.click(screen.getByRole("button", {name: "English"}));
  expect(screen.getByRole("group", {name: "Language"})).toBeTruthy();
  expect(document.documentElement.lang).toBe("en");
  expect(screen.getByRole("alert").textContent).toContain("Username must");
  expect(screen.getByRole("textbox")).toBe(username);
  expect(username.value).toBe("a");
  expect(localStorage.getItem(storageKey)).toBe("en");
  view.unmount();
  loginPage();
  expect(screen.getByRole("button", {name: "English", pressed: true})).toBeTruthy();
  fireEvent.click(screen.getByRole("button", {name: "Bahasa Indonesia"}));
  expect(document.documentElement.lang).toBe("id");
});

it("translates existing API errors without leaking details", async () => {
  loginPage();
  const username = screen.getByRole("textbox") as HTMLInputElement;
  fireEvent.change(username, {target: {value: "traveler"}});
  fireEvent.change(screen.getByPlaceholderText("Masukkan kata sandi"), {target: {value: "secret"}});
  fireEvent.submit(username.form!);
  expect((await screen.findByRole("alert")).textContent).toBe("Nama pengguna atau kata sandi salah.");
  fireEvent.click(screen.getByRole("button", {name: "English"}));
  expect(screen.getByRole("alert").textContent).toBe("Incorrect username or password.");
  expect(feedbackKey(new ApiRequestError("private", 500, "INTERNAL_SERVER_ERROR"))).toBe("Something went wrong. Please try again.");
});

it("handles invalid preferences, missing labels and literal interpolation", () => {
  localStorage.setItem(storageKey, "invalid");
  expect(readLanguage()).toBe("id");
  expect(translations.id.label("Unknown label")).toBe("Unknown label");
  expect(translations.id.t("Delete {title}", {title: "$& Login"})).toBe("Hapus $& Login");
});

import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Programs from "./pages/Programs";
import Contact from "./pages/Contact";
import AdminRouter from "./admin/AdminRouter";
import { CMSProvider } from "./context/CMSContext";

describe("Public CMS integration & fallbacks", () => {
  beforeEach(() => {
    global.fetch = jest.fn((url) => {
      if (String(url).includes("/cms/auth/session/")) {
        return Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: "Unauthorized" }),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
      });
    });
  });

  test("Home renders hero and fallback sections cleanly", () => {
    render(
      <CMSProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Home />
        </MemoryRouter>
      </CMSProvider>
    );
    expect(screen.getByText(/Shaping Minds through/i)).toBeInTheDocument();
  });

  test("Programs renders fallback tracks cleanly", () => {
    render(
      <CMSProvider>
        <MemoryRouter initialEntries={["/programs"]}>
          <Programs />
        </MemoryRouter>
      </CMSProvider>
    );
    expect(screen.getAllByText(/Academic Programs/i).length).toBeGreaterThan(0);
  });

  test("Contact renders enquiry form and contact methods", () => {
    render(
      <CMSProvider>
        <MemoryRouter initialEntries={["/contact"]}>
          <Contact />
        </MemoryRouter>
      </CMSProvider>
    );
    expect(screen.getByText(/Send us a Message/i)).toBeInTheDocument();
  });

  test("Unauthenticated /admin redirects to /admin/login", async () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/admin/*" element={<AdminRouter />} />
        </Routes>
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText(/CMS Administrator Sign In/i)).toBeInTheDocument();
    });
  });
});

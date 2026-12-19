import React, { useEffect, useState } from "react";
import {
  BarChart3,
  Bell,
  CakeSlice,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { api } from "./lib/api";
import { Dialog } from "./components/BakeryUI";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
import Expenses from "./pages/Expenses";
import Reports from "./pages/Reports";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [section, setSection] = useState("Dashboard");
  const [refresh, setRefresh] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [search, setSearch] = useState("");
  const signupPath = window.location.pathname.replace(/\/+$/, "") === "/signup";
  const notify = (message) => setAlertMessage(message);
  const reload = () => setRefresh((v) => v + 1);
  useEffect(() => {
    const token = localStorage.getItem("crumb-token");
    if (!token) {
      setChecking(false);
      return;
    }
    api("/auth/me")
      .then(setUser)
      .catch(() => localStorage.removeItem("crumb-token"))
      .finally(() => setChecking(false));
    const expire = () => setUser(null);
    window.addEventListener("auth-expired", expire);
    return () => window.removeEventListener("auth-expired", expire);
  }, []);
  useEffect(() => {
    if (user && signupPath) window.history.replaceState({}, "", "/");
  }, [user, signupPath]);
  function signOut() {
    localStorage.removeItem("crumb-token");
    setUser(null);
  }
  if (checking)
    return (
      <div className="loading-screen">
        <div className="brand-mark">
          <CakeSlice />
        </div>
        <span>Getting the bakery ready…</span>
      </div>
    );
  if (!user) {
    return signupPath ? (
      <Signup onSignup={setUser} />
    ) : (
      <Login onLogin={setUser} />
    );
  }
  const nav = [
    {
      label: "OVERVIEW",
      items: [
        { name: "Dashboard", icon: LayoutDashboard },
        { name: "Reports", icon: BarChart3 },
      ],
    },
    {
      label: "YOUR BAKERY",
      items: [
        { name: "Orders", icon: ShoppingBag },
        { name: "Products & stock", icon: Package },
        { name: "Customers", icon: Users },
        { name: "Expenses", icon: Wallet },
      ],
    },
  ];
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setSection("Dashboard");
          }}
        >
          <span className="brand-mark">
            <CakeSlice size={20} />
          </span>
          <span>
            crumb<span className="brand-light">ledger</span>
            <small>BAKERY MANAGER</small>
          </span>
        </a>
        <div className="shop-chip">
          <span className="shop-avatar">
            {(user.name || "B").slice(0, 1).toUpperCase()}
          </span>
          <span>
            <b>{user.name}</b>
            <small>Your bakery</small>
          </span>
          <ChevronDown size={15} />
        </div>
        {nav.map((group) => (
          <div className="nav-group" key={group.label}>
            <span className="nav-label">{group.label}</span>
            {group.items.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => {
                  setSection(name);
                  setMenuOpen(false);
                  setSearch("");
                }}
                className={`nav-link ${section === name ? "active" : ""}`}
              >
                <Icon size={18} />
                <span>{name}</span>
                {name === "Orders" && <span className="nav-dot" />}
              </button>
            ))}
          </div>
        ))}
        <div className="sidebar-bottom">
          <div className="help-card">
            <Sparkles size={18} />
            <strong>Keep making magic.</strong>
            <p>Your small business is growing, one lovely order at a time.</p>
          </div>
          <button className="nav-link" onClick={signOut}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
          <span className="version">CRUMB LEDGER · 1.0</span>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            aria-label="Menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>Bakery</span>
            <span className="slash">/</span>
            <strong>{section}</strong>
          </div>
          <div className="top-actions">
            <div className="today-label">
              <CalendarDays size={16} />
              <span>
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </div>
            <button
              className="icon-button notification"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <i />
            </button>
            <div className="avatar">
              {(user.name || "B").slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        <div className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                {section === "Dashboard"
                  ? "A FRESH LOOK AT YOUR BUSINESS"
                  : "YOUR BAKERY WORKSPACE"}
              </p>
              <h1>
                {section === "Dashboard" ? (
                  <>
                    Good things are{" "}
                    <span className="heading-script">baking.</span>
                  </>
                ) : (
                  section
                )}
              </h1>
              <p className="muted">
                {section === "Dashboard"
                  ? "Here's how your little business is doing today."
                  : section === "Products & stock"
                    ? "Keep your menu fresh and your shelves in check."
                    : section === "Orders"
                      ? "Every sweet order, from first hello to hand-off."
                      : section === "Customers"
                        ? "The lovely people who keep you baking."
                        : section === "Expenses"
                          ? "The little costs that go into the big picture."
                          : "The numbers behind your next good idea."}
              </p>
            </div>
          </div>
          {section === "Dashboard" && (
            <Dashboard refresh={refresh} notify={notify} />
          )}
          {section === "Products & stock" && (
            <Products
              refresh={refresh}
              reload={reload}
              notify={notify}
              search={search}
              setSearch={setSearch}
            />
          )}
          {section === "Orders" && (
            <Orders
              refresh={refresh}
              reload={reload}
              notify={notify}
              search={search}
              setSearch={setSearch}
            />
          )}
          {section === "Customers" && (
            <Customers
              refresh={refresh}
              reload={reload}
              notify={notify}
              search={search}
              setSearch={setSearch}
            />
          )}
          {section === "Expenses" && (
            <Expenses refresh={refresh} reload={reload} notify={notify} />
          )}
          {section === "Reports" && <Reports notify={notify} />}
          <footer className="page-footer">
            <span>
              Made with a little <span className="heart">♥</span> for your
              bakery
            </span>
            <span>Crumb Ledger · Keep it sweet</span>
          </footer>
        </div>
      </main>
      {alertMessage && (
        <Dialog
          actions={
            <button
              autoFocus
              className="button primary"
              onClick={() => setAlertMessage("")}
            >
              Okay
            </button>
          }
          onClose={() => setAlertMessage("")}
          title="Notice"
        >
          <p>{alertMessage}</p>
        </Dialog>
      )}
    </div>
  );
}

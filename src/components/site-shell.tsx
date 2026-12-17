import { Link, useRouterState } from "@tanstack/react-router";
import { Bookmark, Home2, Book, Task, Setting2, HambergerMenu } from "iconsax-react";
import DayNightToggle from "@/components/day-night-toggle";
import { useLearning } from "@/components/learning-provider";
export function SiteHeader({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <>
      {open ? <button className="sidebar-backdrop" type="button" aria-label="Menyuni yopish" onClick={onClose} /> : null}
      <aside id="site-sidebar" className={`site-sidebar${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <Link to="/" className="brand" aria-label="Muallimi Soniy bosh sahifa" onClick={onClose} tabIndex={open ? 0 : -1}>
          <span className="brand-mark">
            <img src="/logo.png" alt="" />
          </span>
        </Link>
        <nav aria-label="Asosiy navigatsiya">
          {(
            [
              { to: "/", name: "Bosh sahifa", icon: Home2 },
              { to: "/lessons", name: "Darslar", icon: Book },
              { to: "/tests", name: "Testlar", icon: Task },
              { to: "/source", name: "Asl manba", icon: Bookmark },
              { to: "/settings", name: "Sozlamalar", icon: Setting2 },
            ] as const
          ).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              title={item.name}
              onClick={onClose}
              tabIndex={open ? 0 : -1}
              className={
                "nav-link " +
                ((item.to === "/" ? path === "/" : path.startsWith(item.to)) ? "active" : "")
              }
            >
              <item.icon className="sidebar-nav-icon" size={24} />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
export function AppBar({ sidebarOpen, onMenuClick }: { sidebarOpen: boolean; onMenuClick: () => void }) {
  const state = useLearning();
  return (
    <header className="app-bar">
      <div className="site-status-banner" role="status" aria-label="Sayt test rejimida ishlayapti">
        <span className="site-status-track" aria-hidden="true">
          <span className="site-status-set">
            <span lang="uz">Sayt hozircha test rejimida ishlayapti</span>
            <span lang="ru">Сайт пока работает в тестовом режиме</span>
            <span lang="en">The site is currently in test mode</span>
          </span>
          <span className="site-status-set" aria-hidden="true">
            <span lang="uz">Sayt hozircha test rejimida ishlayapti</span>
            <span lang="ru">Сайт пока работает в тестовом режиме</span>
            <span lang="en">The site is currently in test mode</span>
          </span>
        </span>
      </div>
      <button
        className="sidebar-toggle"
        type="button"
        aria-label={sidebarOpen ? "Yon menyuni yopish" : "Yon menyuni ochish"}
        aria-expanded={sidebarOpen}
        aria-controls="site-sidebar"
        onClick={onMenuClick}
      >
        <HambergerMenu size={24} />
      </button>
      <div className="header-actions">
        <DayNightToggle
          mode={state.theme === "dark" ? "night" : "day"}
          onChange={(mode) => state.setTheme(mode === "night" ? "dark" : "light")}
        />
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span>
        <span className="footer-brand" lang="ar" dir="rtl">معلم ثاني</span>{" "}
        <span className="footer-dot">·</span> Ilm sari, qadamma-qadam.
      </span>
      <span>Ahmad Hodiy Maqsudiy kitobi asosida</span>
    </footer>
  );
}

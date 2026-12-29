import { Link, useRouterState } from "@tanstack/react-router";
import { Book, Book1, Element4, Home2, Setting2, Task } from "iconsax-react";
import { useEffect, useState, type FormEvent } from "react";
import { useLearning } from "@/components/learning-provider";
function getProfileAvatarSrc(gender: "female" | "male") {
  return gender === "male"
    ? "/images/lingora-profile-male.webp"
    : "/images/lingora-profile-female.webp";
}

export function SiteHeader({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const state = useLearning();
  return (
    <>
      {open ? <button className="sidebar-backdrop" type="button" aria-label="Menyuni yopish" onClick={onClose} /> : null}
      <aside id="site-sidebar" className={`site-sidebar${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <Link to="/" className="brand" aria-label="Muallimi Soniy bosh sahifa" onClick={onClose} tabIndex={open ? 0 : -1}>
          <span className="brand-mark">
            <img src="/images/lingora-bird-mascot.webp" alt="" width={42} height={42} decoding="async" />
          </span>
          <span className="brand-copy"><strong>Muallimi Soniy</strong><small>Arab yozuvini o‘rganish</small></span>
        </Link>
        <nav aria-label="Asosiy navigatsiya">
          {(
            [
              { to: "/", name: "Bosh sahifa", icon: Home2 },
              { to: "/lessons", name: "Darslar", icon: Book },
              { to: "/tests", name: "Testlar", icon: Task },
              { to: "/about", name: "Kitob haqida", icon: Book1 },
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
        <Link to="/settings" hash="profile" className={`sidebar-profile-link${path.startsWith("/settings") ? " active" : ""}`} onClick={onClose} tabIndex={open ? 0 : -1}>
          <span className="profile-avatar" aria-hidden="true">{state.profileReady ? <img src={getProfileAvatarSrc(state.profileGender)} alt="" width={36} height={36} decoding="async" /> : null}</span>
          <span className="sidebar-profile-copy"><strong>{state.profileName || "Profil"}</strong><small>Profilni tahrirlash</small></span>
          <Setting2 className="sidebar-profile-settings" size={17} aria-hidden="true" />
        </Link>
      </aside>
    </>
  );
}
export function ProfileSetupGate() {
  const state = useLearning();
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"female" | "male" | null>(null);

  useEffect(() => {
    if (!state.profileReady) return;
    setName(state.profileName);
    setGender(state.profileConfirmed ? state.profileGender : null);
  }, [state.profileReady, state.profileConfirmed, state.profileName, state.profileGender]);

  useEffect(() => {
    if (!state.profileReady || state.profileConfirmed) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [state.profileReady, state.profileConfirmed]);

  if (!state.profileReady || state.profileConfirmed) return null;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!gender) return;
    state.confirmProfile(name, gender);
  };

  return (
    <div className="profile-gate-backdrop">
      <form className="profile-gate" role="dialog" aria-modal="true" aria-labelledby="profile-gate-title" onSubmit={submit}>
        <img className="profile-gate-avatar" src={getProfileAvatarSrc(gender ?? state.profileGender)} alt="Tanlangan profil rasmi" width={72} height={72} decoding="async" />
        <div className="profile-gate-kicker">MUALLIMI SONIY</div>
        <h2 id="profile-gate-title">Profilingizni sozlang</h2>
        <p>Davom etish uchun ismingizni kiriting va avatar tanlang.</p>
        <label className="profile-gate-name">Ismingiz
          <input autoFocus autoComplete="given-name" maxLength={40} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ismingizni yozing" required />
        </label>
        <fieldset className="profile-gate-genders">
          <legend>Jinsni tanlang</legend>
          {(["female", "male"] as const).map((option) => (
            <label className={gender === option ? "selected" : ""} key={option}>
              <input type="radio" name="profile-gender" value={option} checked={gender === option} onChange={() => setGender(option)} />
              <span className="profile-avatar"><img src={getProfileAvatarSrc(option)} alt="" width={38} height={38} decoding="async" /></span>
              <span>{option === "female" ? "Ayol" : "Erkak"}</span>
            </label>
          ))}
        </fieldset>
        <button className="profile-gate-submit" type="submit" disabled={!name.trim() || !gender}>Tasdiqlash va davom etish <span aria-hidden="true">→</span></button>
      </form>
    </div>
  );
}
export function MobileBottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const items = [
    { to: "/", name: "Asosiy", icon: Home2, main: false },
    { to: "/tests", name: "Testlar", icon: Task, main: false },
    { to: "/lessons", name: "Darslar", icon: Element4, main: true },
    { to: "/about", name: "Kitob", icon: Book1, main: false },
    { to: "/settings", name: "Sozlamalar", icon: Setting2, main: false },
  ] as const;

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobil navigatsiya">
      {items.map((item) => {
        const isActive = item.to === "/" ? path === "/" : path.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`mb-tab${item.main ? " mb-tab-main" : ""}${isActive ? " active" : ""}`}
          >
            <i className="mb-icon" aria-hidden="true">
              <item.icon size={item.main ? 25 : 22} color="currentColor" variant={item.main || isActive ? "Bold" : "Linear"} />
            </i>
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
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

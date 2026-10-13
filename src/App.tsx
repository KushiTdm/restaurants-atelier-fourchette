import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import MenuPage from './pages/MenuPage';
import PrivatisationPage from './pages/PrivatisationPage';

// Height of the fixed navbar (Tailwind h-16 = 4rem). Sections land just below it.
const NAV_OFFSET = 64;

// On every navigation: scroll to the hash target if there is one, otherwise
// reset to the top of the page (so route changes don't keep the old scroll
// position).
//
// Why an instant jump that's re-asserted, rather than one smooth scroll:
// after a cross-page navigation the Home page mounts and immediately runs
// GSAP's `ScrollTrigger.refresh()` (on `load` and ~800ms in). A long smooth
// scroll launched at the same time gets interrupted by that refresh and lands
// short. An instant jump is atomic, and re-asserting it across the load window
// guarantees the section ends up just under the navbar regardless of what GSAP
// or late-decoding images do.
function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const id = location.hash.slice(1);
    let active = true;

    const jump = () => {
      if (!active) return;
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
      // Force an instant jump, bypassing the global `scroll-behavior: smooth`.
      // A cross-page landing should be immediate (deep-link feel), and a long
      // smooth scroll here would race the GSAP refreshes that fire while the
      // destination page is still loading.
      const root = document.documentElement;
      const prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, Math.max(0, top));
      root.style.scrollBehavior = prev;
    };

    // Re-assert across the window where images settle and GSAP refreshes fire.
    const timers = [0, 60, 160, 320, 600, 900, 1300].map((d) => window.setTimeout(jump, d));
    window.addEventListener('load', jump);

    // Stop re-asserting the moment the user scrolls themselves, so we never
    // fight them. (Programmatic scrolls don't fire these input events.)
    const release = () => {
      active = false;
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('load', jump);
      window.removeEventListener('wheel', release);
      window.removeEventListener('touchstart', release);
      window.removeEventListener('keydown', release);
    };
    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('touchstart', release, { passive: true });
    window.addEventListener('keydown', release);

    return release;
  }, [location.pathname, location.hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <div className="min-h-screen bg-cream-50 font-sans">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/privatisation" element={<PrivatisationPage />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

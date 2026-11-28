import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Navbar, Footer } from "./components/Common";
import Home from "./pages/Home";
import Pets from "./pages/Pets";
import Pet from "./pages/Pet";
import Match from "./pages/Match";
import Apply from "./pages/Apply";
import My from "./pages/My";
import Donate from "./pages/Donate";
import Help from "./pages/Help";
import Stories from "./pages/Stories";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

const Admin = lazy(() => import("./pages/admin/Admin"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Navbar />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pets" element={<Pets />} />
          <Route path="/pets/:id" element={<Pet />} />
          <Route path="/match" element={<Match />} />
          <Route path="/apply/:id" element={<Apply />} />
          <Route path="/my" element={<My />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/help" element={<Help />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin/*" element={<Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-bark text-oat">Loading…</div>}><Admin /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
    </>
  );
}

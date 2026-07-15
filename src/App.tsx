import { useState, useEffect } from "react";
import "./App.css";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AdminGuard from "./components/AdminGuard";
// import ChatButton from './components/ChatButton';
// CHANGE: temporarily disabled

import RegistrationModal from "./components/RegistrationModal";

import HomePage from "./sections/HomePage";
import AboutPage from "./sections/AboutPage";
import ContactPage from "./sections/ContactPage";
import MerchPage from "./sections/MerchPage";
import NewsPage from "./sections/NewsPage";
import DetailPage from "./sections/DetailPage";
import AdminPage from "./sections/AdminPage";

/*
CHANGE: React Router imports
These replace the manual page switching system
*/

import { Routes, Route, useNavigate, useParams } from "react-router-dom";

function App() {
  const [isLoading, setIsLoading] = useState(true);

  const [registrationEvent, setRegistrationEvent] = useState<{
    id: string;
    title: string;
  } | null>(null);

  /*
  CHANGE: navigation is now handled by React Router
  */

  const navigate = useNavigate();

  /*
  Loading screen (UNCHANGED)
  */

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  /*
  Registration modal logic (UNCHANGED)
  */

  const handleRegister = (eventId: string, title: string) => {
    setRegistrationEvent({ id: eventId, title });
  };

  /*
CHANGE: wrapper for news details
*/

  function NewsDetailWrapper() {
    const { id } = useParams();

    return (
      <DetailPage
        type="news"
        id={id || ""}
        onBack={() => navigate("/news")}
        onRegister={handleRegister}
      />
    );
  }

  /*
CHANGE: wrapper for event details
*/

  function EventDetailWrapper() {
    const { id } = useParams();

    return (
      <DetailPage
        type="event"
        id={id || ""}
        onBack={() => navigate("/news")}
        onRegister={handleRegister}
      />
    );
  }

  /*
  Loading screen UI (UNCHANGED)
  */

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border-4 border-aces-green border-t-transparent rounded-full animate-spin" />
          <span className="font-heading font-bold text-xl text-aces-black">
            ACES
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* CHANGE: Navbar no longer needs props */}
      <Navbar />

      <main className="relative">
        {/* CHANGE: React Router replaces renderPage() */}

        <Routes>
          {/* HOME */}
          <Route
            path="/"
            element={
              <HomePage
                onPageChange={(page: string) => {
                  if (page === "home") navigate("/");
                  else navigate(`/${page}`);
                }}
              />
            }
          />
          {/* ABOUT */}
          <Route path="/about" element={<AboutPage />} />
          {/* CONTACT */}
          <Route path="/contact" element={<ContactPage />} />
          {/* MERCH */}
          <Route path="/merch" element={<MerchPage />} />
          {/* NEWS */}
          <Route
            path="/news"
            element={
              <NewsPage
                onNavigate={(page: string, params?: any) => {
                  // CHANGE: news detail
                  if (page === "detail" && params?.type === "news") {
                    navigate(`/news/${params.id}`);
                  }

                  // CHANGE: event detail
                  else if (page === "detail" && params?.type === "event") {
                    navigate(`/events/${params.id}`);
                  }

                  // fallback navigation
                  else if (page === "news") {
                    navigate("/news");
                  } else {
                    navigate(`/${page}`);
                  }
                }}
              />
            }
          />
          {/* NEWS DETAIL */}
          <Route path="/news/:id" element={<NewsDetailWrapper />} />
          {/* EVENTS DETAIL */}
          <Route path="/events/:id" element={<EventDetailWrapper />} />
          {/* ADMIN */}
          {/* CHANGE: /admin is now a real, directly-reachable route.
              AdminGuard shows a password form before rendering AdminPage.
              Wrong password -> redirect home + 30s cooldown (see AdminGuard.tsx). */}
          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminPage onNavigate={(path: string) => navigate(path)} />
              </AdminGuard>
            }
          />
        </Routes>
      </main>

      <Footer />

      {/* <ChatButton onPageChange={handlePageChange} /> */}
      {/* CHANGE: disabled since navigation system changed */}

      {/* Registration Modal */}

      {registrationEvent && (
        <RegistrationModal
          eventId={registrationEvent.id}
          eventTitle={registrationEvent.title}
          onClose={() => setRegistrationEvent(null)}
          onSuccess={() => setRegistrationEvent(null)}
        />
      )}
    </div>
  );
}

export default App;

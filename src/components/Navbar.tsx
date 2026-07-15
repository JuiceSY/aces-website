import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const navItems = [
  { path: "/", label: "Home" },
  { path: "/merch", label: "Merch" },
  { path: "/news", label: "News" },
  { path: "/about", label: "About Us" },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isHomePage = location.pathname === "/";

  //Admin route: hide nav items/contact button/mobile menu, show logo only

  const isAdminPage = location.pathname.startsWith("/admin");

  //Scroll detection (UNCHANGED)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  //Close mobile menu when route changes

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  //Replace onPageChange with router navigation

  const handleNavClick = (path: string) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  //Navbar background logic (UNCHANGED)

  const getNavStyle = () => {
    if (!isHomePage) {
      return "bg-white shadow-lg";
    }

    return isScrolled
      ? "bg-white/95 backdrop-blur-xl shadow-lg"
      : "bg-transparent";
  };

  //Text color logic (UNCHANGED)

  const getTextColor = () => {
    if (!isHomePage || isScrolled) {
      return "text-aces-black";
    }
    return "text-white";
  };

  const getNavLinkStyle = (isActive: boolean) => {
    if (isActive) {
      return "bg-black text-white hover:text-white";
    }

    if (!isHomePage || isScrolled) {
      return "text-gray-700 hover:text-black hover:bg-gray-100";
    }

    return "text-white/80 hover:text-white hover:bg-white/10";
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${getNavStyle()}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* LOGO */}

          <button
            onClick={() => navigate(isAdminPage ? "/admin" : "/")}
            className="flex items-center gap-2 group transition-transform duration-300 hover:scale-105"
          >
            <div className="relative">
              <img
                src="res/aces_logo.svg"
                alt="ACES Logo"
                className="w-8 h-8 object-contain transition-transform duration-300 bg-transparent"
              />
            </div>

            <span
              className={`text-xl font-heading font-bold tracking-[0.2em] transition-colors duration-300 ${getTextColor()}`}
            >
              ACES
            </span>
          </button>

          {/*hide everything below on the admin route */}
          {!isAdminPage && (
            <>
              {/* DESKTOP NAV LINKS */}

              <div className="hidden md:flex items-center gap-2">
                {navItems.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => handleNavClick(item.path)}
                    className={`nav-link transition-all duration-300 ${getNavLinkStyle(
                      location.pathname === item.path,
                    )}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* CONTACT BUTTON */}

              <div className="hidden md:block">
                <button
                  onClick={() => navigate("/contact")}
                  className={`px-6 py-2.5 rounded-full font-medium text-sm transition-all duration-300 ${
                    !isHomePage || isScrolled
                      ? "bg-black text-white hover:bg-gray-800 hover:scale-105"
                      : "bg-white text-black hover:bg-gray-100 hover:scale-105"
                  }`}
                >
                  Contact Us
                </button>
              </div>

              {/* MOBILE MENU BUTTON */}

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`md:hidden p-2 rounded-lg transition-colors duration-300 ${
                  !isHomePage || isScrolled
                    ? "text-aces-black hover:bg-gray-100"
                    : "text-white hover:bg-white/10"
                }`}
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* MOBILE MENU */}
      {/* never render the mobile menu on the admin route */}

      {!isAdminPage && (
        <div
          className={`md:hidden absolute top-full left-0 right-0 bg-white shadow-xl transition-all duration-300 overflow-hidden ${
            isMobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavClick(item.path)}
                className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                  location.pathname === item.path
                    ? "bg-black text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              onClick={() => navigate("/contact")}
              className="w-full text-left px-4 py-3 rounded-xl font-medium bg-aces-green text-white hover:bg-aces-green-dark transition-all duration-300"
            >
              Contact Us
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

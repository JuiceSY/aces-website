import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";

//NOTE: MAKE IT MORE SECURE NEXT TIME BY HAVING IT STORED ON CLOUD INSTEAD OF HARDCODED
const ADMIN_PASSWORD = "aces2025";
const COOLDOWN_SECONDS = 30;
const COOLDOWN_STORAGE_KEY = "admin_cooldown_until";
const AUTH_STORAGE_KEY = "admin_authenticated";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem(AUTH_STORAGE_KEY) === "true",
  );

  // Check/refresh cooldown countdown every second
  useEffect(() => {
    const checkCooldown = () => {
      const until = Number(localStorage.getItem(COOLDOWN_STORAGE_KEY) || 0);
      const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setCooldownRemaining(remaining);
    };

    checkCooldown();
    const interval = setInterval(checkCooldown, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (cooldownRemaining > 0) return;

    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
      setIsAuthenticated(true);
      setError("");
    } else {
      // Wrong password: start cooldown and redirect home
      const cooldownUntil = Date.now() + COOLDOWN_SECONDS * 1000;
      localStorage.setItem(COOLDOWN_STORAGE_KEY, String(cooldownUntil));
      setCooldownRemaining(COOLDOWN_SECONDS);
      setPassword("");
      navigate("/");
    }
  };

  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <section className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-card p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-aces-light-gray flex items-center justify-center mx-auto mb-6">
          <Lock className="w-6 h-6 text-aces-dark-gray" />
        </div>

        <h1 className="font-heading text-2xl font-bold text-aces-black mb-2">
          Admin Access
        </h1>
        <p className="text-aces-medium-gray text-sm mb-6">
          Enter the admin password to continue.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoFocus
            disabled={cooldownRemaining > 0}
            className="w-full px-4 py-3 rounded-xl border border-aces-border-gray bg-aces-light-gray text-aces-dark-gray placeholder:text-aces-medium-gray/60 focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20 transition-all duration-300 disabled:opacity-50"
          />

          {cooldownRemaining > 0 ? (
            <p className="text-sm text-aces-red font-medium">
              Too many attempts. Try again in {cooldownRemaining}s.
            </p>
          ) : (
            error && (
              <p className="text-sm text-aces-red font-medium">{error}</p>
            )
          )}

          <button
            type="submit"
            disabled={cooldownRemaining > 0}
            className="w-full py-3 bg-aces-black text-white font-medium rounded-xl transition-all duration-300 hover:bg-gray-800 disabled:opacity-50 disabled:hover:bg-aces-black"
          >
            {cooldownRemaining > 0 ? `Wait ${cooldownRemaining}s` : "Enter"}
          </button>
        </form>
      </div>
    </section>
  );
}

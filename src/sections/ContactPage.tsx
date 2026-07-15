import { useState, useEffect, useRef } from "react";
import { Instagram, Mail, Facebook, Send } from "lucide-react";
import { contactApi } from "@/lib/api";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    contactNumber: "",
    message: "",
  });
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await contactApi.create(formData);

      alert("Message sent! We will get back to you soon.");

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        contactNumber: "",
        message: "",
      });
    } catch (error) {
      console.error("Failed to send message:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <section
      ref={sectionRef}
      className="min-h-screen bg-white hexagon-bg pt-28 pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left Column - Contact Info */}
          <div
            className={`transition-all duration-700 ${
              isVisible
                ? "opacity-100 translate-x-0"
                : "opacity-0 -translate-x-12"
            }`}
          >
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-aces-black mb-8 leading-tight">
              Get in touch
              <br />
              with ACES
            </h2>

            <p className="text-aces-medium-gray text-lg mb-10 max-w-md">
              Have questions or want to collaborate? We would love to hear from
              you. Reach out to us through any of the channels below or send us
              a message.
            </p>

            {/* Contact Links */}
            <div className="space-y-4">
              <a
                href="https://instagram.com/dlslaces"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group"
              >
                <div className="w-12 h-12 rounded-full bg-aces-light-gray flex items-center justify-center text-aces-dark-gray transition-all duration-300 group-hover:bg-aces-green group-hover:text-white group-hover:scale-110">
                  <Instagram className="w-5 h-5" />
                </div>
                <span className="text-aces-dark-gray font-medium group-hover:text-aces-green transition-colors">
                  @dlslaces
                </span>
              </a>

              <a
                href="mailto:aces@dlsl.edu.ph"
                className="flex items-center gap-4 group"
              >
                <div className="w-12 h-12 rounded-full bg-aces-light-gray flex items-center justify-center text-aces-dark-gray transition-all duration-300 group-hover:bg-aces-green group-hover:text-white group-hover:scale-110">
                  <Mail className="w-5 h-5" />
                </div>
                <span className="text-aces-dark-gray font-medium group-hover:text-aces-green transition-colors">
                  aces@dlsl.edu.ph
                </span>
              </a>

              <a
                href="https://facebook.com/acesdlsl"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group"
              >
                <div className="w-12 h-12 rounded-full bg-aces-light-gray flex items-center justify-center text-aces-dark-gray transition-all duration-300 group-hover:bg-aces-green group-hover:text-white group-hover:scale-110">
                  <Facebook className="w-5 h-5" />
                </div>
                <span className="text-aces-dark-gray font-medium group-hover:text-aces-green transition-colors">
                  /acesdlsl
                </span>
              </a>
            </div>
          </div>

          {/* Right Column - Form */}
          <div
            className={`transition-all duration-700 delay-200 ${
              isVisible
                ? "opacity-100 translate-x-0"
                : "opacity-0 translate-x-12"
            }`}
          >
            <div className="bg-white rounded-3xl shadow-card p-8 sm:p-10">
              <h3 className="font-heading text-2xl font-bold text-aces-black mb-2">
                Give us a message
              </h3>
              <p className="text-aces-medium-gray mb-8">
                You can reach out to us anytime.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-aces-dark-gray mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="Placeholder"
                      className="w-full px-4 py-3 rounded-xl border border-aces-border-gray bg-aces-light-gray text-aces-dark-gray placeholder:text-aces-medium-gray/60 focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20 transition-all duration-300"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-aces-dark-gray mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Placeholder"
                      className="w-full px-4 py-3 rounded-xl border border-aces-border-gray bg-aces-light-gray text-aces-dark-gray placeholder:text-aces-medium-gray/60 focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20 transition-all duration-300"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Placeholder"
                    className="w-full px-4 py-3 rounded-xl border border-aces-border-gray bg-aces-light-gray text-aces-dark-gray placeholder:text-aces-medium-gray/60 focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20 transition-all duration-300"
                    required
                  />
                </div>

                {/* Contact Number */}
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-2">
                    Contact Number
                  </label>
                  <div className="flex">
                    <div className="flex items-center px-4 py-3 rounded-l-xl border border-r-0 border-aces-border-gray bg-aces-light-gray text-aces-dark-gray">
                      <span className="text-sm">PH</span>
                      <svg
                        className="w-4 h-4 ml-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                    <div className="flex items-center px-3 py-3 border-y border-aces-border-gray bg-aces-light-gray text-aces-dark-gray text-sm">
                      + 63
                    </div>
                    <input
                      type="tel"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleChange}
                      placeholder="9XX XXX XXXX"
                      className="min-w-0 flex-1 px-4 py-3 rounded-r-xl border border-aces-border-gray bg-aces-light-gray text-aces-dark-gray placeholder:text-aces-medium-gray/60 focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20 transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Leave us a message"
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-aces-border-gray bg-aces-light-gray text-aces-dark-gray placeholder:text-aces-medium-gray/60 focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20 transition-all duration-300 resize-none"
                    required
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-4 bg-aces-black text-white font-medium rounded-xl transition-all duration-300 hover:bg-gray-800 hover:scale-[1.02] flex items-center justify-center gap-2 group"
                >
                  Send Message
                  <Send className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

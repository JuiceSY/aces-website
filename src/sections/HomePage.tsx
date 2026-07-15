import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { homepageApi } from "@/lib/api";

interface HomePageProps {
  onPageChange: (page: string) => void;
}

export default function HomePage({ onPageChange }: HomePageProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [carouselSlides, setCarouselSlides] = useState<
    { id: string; caption: string; image: string }[]
  >([]);

  useEffect(() => {
    const loadSlides = async () => {
      try {
        const data = await homepageApi.getAll();
        setCarouselSlides(data);
        setIsVisible(true);
      } catch (error) {
        console.error("Failed to load homepage slides:", error);
      }
    };

    loadSlides();
  }, []);

  useEffect(() => {
    if (carouselSlides.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [carouselSlides]);

  if (carouselSlides.length === 0) {
    return (
      <section className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      <div className="absolute inset-0 z-0">
        {carouselSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={slide.image}
              alt={slide.caption}
              className="w-full h-full object-cover animate-ken-burns"
            />
          </div>
        ))}
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center text-white px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {/* Main Heading */}
        <h1
          className={`font-heading font-bold text-5xl sm:text-6xl lg:text-7xl mb-6 transition-all duration-800 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          style={{ transitionDelay: "300ms" }}
        >
          Welcome to <span className="text-aces-green">ACES</span>
        </h1>

        {/* Subheading */}
        <p
          className={`text-lg sm:text-xl lg:text-2xl text-white/90 mb-10 font-light tracking-wide transition-all duration-800 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          style={{ transitionDelay: "500ms" }}
        >
          Fostering Innovation | Engineering Excellence
        </p>

        {/* CTA Buttons */}
        <div
          className={`flex flex-col sm:flex-row items-center justify-center gap-4 transition-all duration-800 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          style={{ transitionDelay: "700ms" }}
        >
          <button
            onClick={() => onPageChange("news")}
            className="btn-primary flex items-center gap-2 group"
          >
            Recent News
            <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
          <button
            onClick={() => onPageChange("contact")}
            className="btn-outline"
          >
            Get in Touch
          </button>
        </div>
      </div>

      {/* Carousel Caption & Indicators */}
      <div className="absolute bottom-8 left-0 right-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-4">
            {/* Caption */}
            <p
              className={`text-white/80 text-sm font-medium tracking-wider transition-all duration-500 ${
                isVisible ? "opacity-100" : "opacity-0"
              }`}
              style={{ transitionDelay: "900ms" }}
            >
              {carouselSlides[currentSlide]?.caption}
            </p>

            {/* Dots */}
            <div className="flex items-center gap-2">
              {carouselSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? "bg-white scale-125"
                      : "bg-white/40 hover:bg-white/60"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ken Burns Animation Style */}
      <style>{`
        @keyframes ken-burns {
          0% {
            transform: scale(1.1) translate(0, 0);
          }
          100% {
            transform: scale(1) translate(-2%, -1%);
          }
        }
        .animate-ken-burns {
          animation: ken-burns 8s ease-out forwards;
        }
      `}</style>
    </section>
  );
}

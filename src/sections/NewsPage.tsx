import { useState, useEffect, useRef } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { newsApi, eventsApi } from "@/lib/api";
import type { NewsArticle, Event } from "@/types";

interface NewsPageProps {
  onNavigate: (page: string, params?: { type?: string; id?: string }) => void;
}

export default function NewsPage({ onNavigate }: NewsPageProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [newsData, eventsData] = await Promise.all([
          newsApi.getAll(),
          eventsApi.getAll(),
        ]);

        setNews(newsData);
        setEvents(eventsData);
      } catch (error) {
        console.error("Error loading news/events:", error);
      }
    };

    loadData();

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const featuredArticle = news.find((a) => a.featured);
  const otherArticles = news.filter((a) => !a.featured);

  // Group events by month
  const eventsByMonth = events.reduce(
    (acc, event) => {
      if (!acc[event.month]) {
        acc[event.month] = [];
      }
      acc[event.month].push(event);
      return acc;
    },
    {} as Record<string, Event[]>,
  );

  const handleNewsClick = (id: string) => {
    onNavigate("detail", { type: "news", id });
  };

  const handleEventClick = (id: string) => {
    onNavigate("detail", { type: "event", id });
  };

  return (
    <section
      ref={sectionRef}
      className="min-h-screen bg-white hexagon-bg pt-28 pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* News Section - Takes 3 columns */}
          <div className="lg:col-span-3">
            <h2
              className={`font-heading text-3xl sm:text-4xl font-bold text-aces-black mb-8 transition-all duration-700 ${
                isVisible
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-8"
              }`}
            >
              Recent News
            </h2>

            <div className="space-y-6">
              {/* Featured Article */}
              {featuredArticle && (
                <div
                  onClick={() => handleNewsClick(featuredArticle.id)}
                  className={`group relative rounded-2xl overflow-hidden shadow-card transition-all duration-700 hover:shadow-card-hover cursor-pointer ${
                    isVisible
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-8"
                  }`}
                  style={{ transitionDelay: "200ms" }}
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={featuredArticle.image}
                      alt={featuredArticle.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex items-center gap-2 text-white/70 text-sm mb-2">
                      <Calendar className="w-4 h-4" />
                      <span>{featuredArticle.date}</span>
                    </div>
                    <h3 className="font-heading font-bold text-white text-xl sm:text-2xl mb-3">
                      {featuredArticle.title}
                    </h3>
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-medium rounded-full transition-all duration-300 hover:bg-aces-green hover:text-white group/btn">
                      View More
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                    </button>
                  </div>
                </div>
              )}

              {/* Other Articles */}
              <div className="grid grid-cols-1 gap-4">
                {otherArticles.map((article, index) => (
                  <div
                    key={article.id}
                    onClick={() => handleNewsClick(article.id)}
                    className={`group flex gap-4 bg-white rounded-xl overflow-hidden shadow-card transition-all duration-500 hover:shadow-card-hover cursor-pointer ${
                      isVisible
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-8"
                    }`}
                    style={{ transitionDelay: `${400 + index * 100}ms` }}
                  >
                    <div className="w-32 sm:w-40 flex-shrink-0 overflow-hidden">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex-1 py-4 pr-4">
                      <div className="flex items-center gap-2 text-aces-medium-gray text-xs mb-2">
                        <Calendar className="w-3 h-3" />
                        <span>{article.date}</span>
                      </div>
                      <h4 className="font-heading font-bold text-aces-black text-sm sm:text-base mb-2 line-clamp-2">
                        {article.title}
                      </h4>
                      <p className="text-aces-medium-gray text-xs sm:text-sm line-clamp-2 mb-3">
                        {article.excerpt}
                      </p>
                      <button className="flex items-center gap-1 px-4 py-1.5 bg-aces-black text-white text-xs font-medium rounded-full transition-all duration-300 hover:bg-aces-green">
                        Read More
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Events Section - Takes 2 columns */}
          <div className="lg:col-span-2">
            <h2
              className={`font-heading text-3xl sm:text-4xl font-bold text-aces-black mb-8 transition-all duration-700 ${
                isVisible
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 translate-x-8"
              }`}
              style={{ transitionDelay: "100ms" }}
            >
              Events info
            </h2>

            <div className="space-y-6">
              {/* Monthly Events */}
              {Object.entries(eventsByMonth).map(
                ([month, monthEvents], monthIndex) => (
                  <div
                    key={month}
                    className={`transition-all duration-700 ${
                      isVisible
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 translate-y-8"
                    }`}
                    style={{ transitionDelay: `${300 + monthIndex * 100}ms` }}
                  >
                    <h3 className="font-heading font-bold text-lg text-aces-black mb-4">
                      {month}
                    </h3>
                    <div className="space-y-3">
                      {monthEvents.map((event) => (
                        <div
                          key={event.id}
                          onClick={() => handleEventClick(event.id)}
                          className="group bg-white rounded-xl p-4 shadow-card transition-all duration-300 hover:shadow-card-hover hover:border-l-4 hover:border-l-aces-green cursor-pointer"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span
                                  className={`w-2.5 h-2.5 rounded-full ${
                                    event.status === "concluded"
                                      ? "bg-aces-red"
                                      : "bg-aces-yellow animate-pulse"
                                  }`}
                                />
                                <span className="text-sm font-medium text-aces-dark-gray">
                                  {event.status === "concluded"
                                    ? "Concluded"
                                    : "Date"}
                                </span>
                              </div>
                              {event.date && (
                                <div className="flex items-center gap-2 text-aces-medium-gray text-xs mb-1">
                                  <Clock className="w-3 h-3" />
                                  <span>
                                    {event.date} • {event.time}
                                  </span>
                                </div>
                              )}
                              {event.venue && (
                                <div className="flex items-center gap-2 text-aces-medium-gray text-xs mb-2">
                                  <MapPin className="w-3 h-3" />
                                  <span>{event.venue}</span>
                                </div>
                              )}
                              <h4 className="font-medium text-aces-black text-sm">
                                {event.title}
                              </h4>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEventClick(event.id);
                              }}
                              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-300 ${
                                event.status === "concluded"
                                  ? "bg-aces-light-gray text-aces-medium-gray cursor-not-allowed"
                                  : "bg-aces-black text-white hover:bg-aces-green"
                              }`}
                              disabled={event.status === "concluded"}
                            >
                              {event.status === "concluded"
                                ? "Closed"
                                : "Register Now"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ),
              )}

              {/* Incoming Events */}
              {/* <div
                className={`transition-all duration-700 ${
                  isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: "600ms" }}
              >
                <h3 className="font-heading font-bold text-lg text-aces-black mb-4">
                  Incoming Events
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      id: "inc1",
                      month: "January",
                      title: "Hardcoded Placeholder",
                    },
                    {
                      id: "inc2",
                      month: "February",
                      title: "Hardcoded Placeholder",
                    },
                  ].map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between bg-white rounded-xl p-4 shadow-card"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-aces-green" />
                        <span className="font-medium text-aces-dark-gray text-sm">
                          {event.month}
                        </span>
                      </div>
                      <span className="text-aces-black text-sm font-medium">
                        {event.title}
                      </span>
                      <button className="px-4 py-1.5 bg-aces-light-gray text-aces-medium-gray text-xs font-medium rounded-full cursor-not-allowed">
                        Register Now
                      </button>
                    </div>
                  ))}
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

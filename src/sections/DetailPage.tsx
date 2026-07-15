import { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  ArrowLeft,
  User,
  Tag,
  Users,
} from "lucide-react";
import { newsApi, eventsApi, participantsApi } from "@/lib/api";
import type { NewsArticle, Event } from "@/types";

interface DetailPageProps {
  type: "news" | "event";
  id: string;
  onBack: () => void;
  onRegister?: (eventId: string, title: string) => void;
}

export default function DetailPage({
  type,
  id,
  onBack,
  onRegister,
}: DetailPageProps) {
  const [item, setItem] = useState<NewsArticle | Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadItem = async () => {
      try {
        setIsLoading(true);

        if (type === "news") {
          const newsList = await newsApi.getAll();
          const found = newsList.find((n) => n.id === id);
          setItem(found || null);
        } else {
          const eventsList = await eventsApi.getAll();
          const found = eventsList.find((e) => e.id === id);

          if (!found) {
            setItem(null);
          } else {
            // fetch participants for this event
            const participants = await participantsApi.getByEvent(found.id);

            setItem({
              ...found,
              registeredParticipants: participants,
            });
          }
        }
      } catch (error) {
        console.error("Error loading detail page:", error);
        setItem(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadItem();
  }, [type, id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white hexagon-bg pt-28 pb-20 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-aces-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-white hexagon-bg pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-aces-black mb-4">Not Found</h2>
          <p className="text-aces-medium-gray mb-6">
            The {type} you are looking for does not exist.
          </p>
          <button
            onClick={onBack}
            className="btn-black flex items-center gap-2 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isNews = type === "news";
  const newsItem = item as NewsArticle;
  const eventItem = item as Event;

  return (
    <div className="min-h-screen bg-white hexagon-bg pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-aces-medium-gray hover:text-aces-black transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to {isNews ? "News" : "Events"}</span>
        </button>

        {/* Hero Image */}
        <div className="rounded-2xl overflow-hidden shadow-card mb-8">
          <img
            src={
              item.image ||
              "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=500&fit=crop"
            }
            alt={item.title}
            className="w-full aspect-[16/10] object-cover"
          />
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-card p-6 sm:p-10">
          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-aces-medium-gray">
            {isNews ? (
              <>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{newsItem.date}</span>
                </div>
                {newsItem.author && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{newsItem.author}</span>
                  </div>
                )}
                {newsItem.category && (
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    <span className="px-3 py-1 bg-aces-light-green text-aces-green rounded-full text-xs font-medium">
                      {newsItem.category}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{eventItem.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{eventItem.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{eventItem.venue}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>
                    {eventItem.registeredParticipants?.length || 0} /{" "}
                    {eventItem.maxParticipants || "Unlimited"} registered
                  </span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    eventItem.status === "concluded"
                      ? "bg-red-100 text-red-600"
                      : eventItem.status === "ongoing"
                        ? "bg-green-100 text-green-600"
                        : "bg-yellow-100 text-yellow-600"
                  }`}
                >
                  {eventItem.status.charAt(0).toUpperCase() +
                    eventItem.status.slice(1)}
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-aces-black mb-6">
            {item.title}
          </h1>

          {/* Content */}
          {isNews ? (
            <div
              className="prose prose-lg max-w-none text-aces-dark-gray
                        [&_p]:text-justify
                        [&_ul]:list-disc [&_ul]:ml-6
                        [&_ol]:list-decimal [&_ol]:ml-6"
              dangerouslySetInnerHTML={{ __html: newsItem.content }}
            />
          ) : (
            <div className="space-y-6">
              <p className="text-lg text-aces-dark-gray">
                {eventItem.description}
              </p>

              {/* Registration Button */}
              {eventItem.status === "upcoming" && onRegister && (
                <div className="pt-6 border-t border-aces-border-gray">
                  <button
                    onClick={() => onRegister(eventItem.id, eventItem.title)}
                    className="btn-primary w-full sm:w-auto"
                  >
                    Register for this Event
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

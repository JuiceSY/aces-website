import { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Users,
  Calendar,
  Newspaper,
  ChevronDown,
  ChevronUp,
  X,
  Search,
  BarChart3,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import { newsApi, eventsApi, participantsApi } from "@/lib/api";
import type { NewsArticle, Event } from "@/types";

interface AdminPageProps {
  onNavigate: (page: string) => void;
}

export default function AdminPage({ onNavigate }: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<"news" | "events">("news");
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<NewsArticle | Event | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [newsData, eventsData] = await Promise.all([
        newsApi.getAll(),
        eventsApi.getAll(),
      ]);

      setNews(newsData);
      setEvents(eventsData);
    } catch (error) {
      console.error("Error loading admin data:", error);
    }
  };

  // Statistics calculation
  const getEventStats = (event: Event) => {
    const participants = event.registeredParticipants || [];
    const total = participants.length;

    const yearLevels: Record<string, number> = {};
    const courses: Record<string, number> = {};
    const sections: Record<string, number> = {};

    participants.forEach((p) => {
      yearLevels[p.yearLevel] = (yearLevels[p.yearLevel] || 0) + 1;
      courses[p.course] = (courses[p.course] || 0) + 1;
      sections[p.section] = (sections[p.section] || 0) + 1;
    });

    return { total, yearLevels, courses, sections };
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
      if (activeTab === "news") {
        await newsApi.delete(id);
      } else {
        await eventsApi.delete(id);
      }

      await loadData();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleEdit = (item: NewsArticle | Event) => {
    setEditingItem(item);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingItem(null);
    setModalMode("create");
    setIsModalOpen(true);
  };

  const handleViewStats = async (event: Event) => {
    try {
      const participants = await participantsApi.getByEvent(event.id);

      setSelectedEvent({
        ...event,
        registeredParticipants: participants,
      });
    } catch (error) {
      console.error("Failed to load participants:", error);
    }
  };

  const filteredNews = news.filter((n) =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredEvents = events.filter((e) =>
    e.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-aces-light-gray pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-heading text-3xl font-bold text-aces-black">
              Admin Dashboard
            </h1>
            <p className="text-aces-medium-gray">
              Manage news, events, and view statistics
            </p>
          </div>
          <button
            // CHANGE: navigate to root instead of /home
            onClick={() => onNavigate("/")}
            className="px-4 py-2 text-sm text-aces-medium-gray hover:text-aces-black transition-colors"
          >
            Back to Website
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setActiveTab("news")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              activeTab === "news"
                ? "bg-aces-black text-white"
                : "bg-white text-aces-dark-gray hover:bg-gray-100"
            }`}
          >
            <Newspaper className="w-5 h-5" />
            News
          </button>
          <button
            onClick={() => setActiveTab("events")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              activeTab === "events"
                ? "bg-aces-black text-white"
                : "bg-white text-aces-dark-gray hover:bg-gray-100"
            }`}
          >
            <Calendar className="w-5 h-5" />
            Events
          </button>
        </div>

        {/* Search and Add */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-aces-medium-gray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-aces-border-gray bg-white focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
            />
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-aces-green text-white font-medium rounded-xl transition-all duration-300 hover:bg-aces-green-dark hover:scale-105"
          >
            <Plus className="w-5 h-5" />
            Add {activeTab === "news" ? "News" : "Event"}
          </button>
        </div>

        {/* Content */}
        {activeTab === "news" ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredNews.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl p-4 shadow-card flex items-center gap-4"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-bold text-aces-black truncate">
                    {item.title}
                  </h3>
                  <p className="text-sm text-aces-medium-gray">{item.date}</p>
                  {item.featured && (
                    <span className="inline-block mt-1 px-2 py-0.5 bg-aces-green text-white text-xs rounded-full">
                      Featured
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-5 h-5 text-aces-medium-gray" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredEvents.map((item) => {
              const stats = getEventStats(item);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-4 shadow-card"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={
                        item.image ||
                        "https://acesconnect.net/uploads/placeholder_aces.svg"
                      }
                      alt={item.title}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading font-bold text-aces-black">
                        {item.title}
                      </h3>
                      <p className="text-sm text-aces-medium-gray">
                        {item.date} • {item.time} • {item.venue}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full ${
                            item.status === "concluded"
                              ? "bg-red-100 text-red-600"
                              : item.status === "ongoing"
                                ? "bg-green-100 text-green-600"
                                : "bg-yellow-100 text-yellow-600"
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="text-sm text-aces-medium-gray">
                          {stats.total} registered
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewStats(item)}
                        className="p-2 hover:bg-aces-light-green rounded-lg transition-colors"
                        title="View Statistics"
                      >
                        <BarChart3 className="w-5 h-5 text-aces-green" />
                      </button>
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-5 h-5 text-aces-medium-gray" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <EditModal
          type={activeTab}
          mode={modalMode}
          item={editingItem}
          onClose={() => setIsModalOpen(false)}
          onSave={() => {
            setIsModalOpen(false);
            loadData();
          }}
        />
      )}

      {/* Statistics Modal */}
      {selectedEvent && (
        <StatsModal
          event={selectedEvent}
          stats={getEventStats(selectedEvent)}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}

// Edit Modal Component
interface EditModalProps {
  type: "news" | "events";
  mode: "create" | "edit";
  item: NewsArticle | Event | null;
  onClose: () => void;
  onSave: () => void;
}

function EditModal({ type, mode, item, onClose, onSave }: EditModalProps) {
  const [formData, setFormData] = useState<Partial<NewsArticle | Event>>(() => {
    if (item) return { ...item };
    if (type === "news") {
      return {
        title: "",
        excerpt: "",
        content: "",
        date: new Date().toISOString().split("T")[0],
        image: "https://acesconnect.net/uploads/placeholder_aces.svg",
        featured: false,
        author: "ACES Editorial Team",
        category: "General",
      };
    }
    return {
      title: "",
      description: "",
      date: new Date().toISOString().split("T")[0],
      time: "9:00 AM",
      venue: "DLSL",
      status: "upcoming",
      month: new Date().toLocaleString("default", { month: "long" }),
      image: "https://acesconnect.net/uploads/placeholder_aces.svg",
      maxParticipants: 100,
    };
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type: inputType } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        inputType === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (type === "news") {
        const newsData = formData as Partial<NewsArticle>;

        if (mode === "create") {
          await newsApi.create(newsData);
        } else if (item) {
          await newsApi.update(item.id, newsData);
        }
      } else {
        const eventData = formData as Partial<Event>;

        if (mode === "create") {
          await eventsApi.create(eventData);
        } else if (item) {
          await eventsApi.update(item.id, eventData);
        }
      }

      onSave();
    } catch (error) {
      console.error("Save failed:", error);
    }
  };

  const isNews = type === "news";
  const newsData = formData as Partial<NewsArticle>;
  const eventData = formData as Partial<Event>;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-aces-border-gray">
          <h3 className="font-heading text-xl font-bold text-aces-black">
            {mode === "create" ? "Create" : "Edit"} {isNews ? "News" : "Event"}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-aces-dark-gray mb-1">
              Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title || ""}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
            />
          </div>

          {isNews ? (
            <>
              <div>
                <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                  Excerpt
                </label>
                <input
                  type="text"
                  name="excerpt"
                  value={newsData.excerpt || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                  Content (HTML)
                </label>
                <textarea
                  name="content"
                  value={newsData.content || ""}
                  onChange={handleChange}
                  rows={5}
                  className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    name="author"
                    value={newsData.author || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={newsData.category || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="featured"
                  checked={newsData.featured || false}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-aces-border-gray text-aces-green focus:ring-aces-green"
                />
                <label className="text-sm text-aces-dark-gray">
                  Featured Article
                </label>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={eventData.description || ""}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                    Date
                  </label>
                  <input
                    type="text"
                    name="date"
                    value={eventData.date || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    name="time"
                    value={eventData.time || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                    Venue
                  </label>
                  <input
                    type="text"
                    name="venue"
                    value={eventData.venue || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    value={eventData.status || "upcoming"}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="concluded">Concluded</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                    Max Participants
                  </label>
                  <input
                    type="number"
                    name="maxParticipants"
                    value={eventData.maxParticipants || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-aces-dark-gray mb-1">
              Image URL
            </label>
            <input
              type="url"
              name="image"
              value={formData.image || ""}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-aces-border-gray text-aces-dark-gray font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-aces-black text-white font-medium rounded-xl hover:bg-gray-800 transition-colors"
            >
              {mode === "create" ? "Create" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Statistics Modal Component
interface StatsModalProps {
  event: Event;
  stats: {
    total: number;
    yearLevels: Record<string, number>;
    courses: Record<string, number>;
    sections: Record<string, number>;
  };
  onClose: () => void;
}

function StatsModal({ event, stats, onClose }: StatsModalProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const participants = event.registeredParticipants || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-aces-border-gray">
          <div>
            <h3 className="font-heading text-xl font-bold text-aces-black">
              Event Statistics
            </h3>
            <p className="text-sm text-aces-medium-gray">{event.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-aces-light-green rounded-xl p-4 text-center">
              <Users className="w-6 h-6 text-aces-green mx-auto mb-2" />
              <p className="text-2xl font-bold text-aces-black">
                {stats.total}
              </p>
              <p className="text-sm text-aces-medium-gray">Total Registered</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <GraduationCap className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-aces-black">
                {Object.keys(stats.yearLevels).length}
              </p>
              <p className="text-sm text-aces-medium-gray">Year Levels</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4 text-center">
              <BookOpen className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-aces-black">
                {Object.keys(stats.courses).length}
              </p>
              <p className="text-sm text-aces-medium-gray">Courses</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-4 text-center">
              <BarChart3 className="w-6 h-6 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-aces-black">
                {event.maxParticipants
                  ? Math.round((stats.total / event.maxParticipants) * 100)
                  : 0}
                %
              </p>
              <p className="text-sm text-aces-medium-gray">Capacity</p>
            </div>
          </div>

          {/* Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Year Levels */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-aces-black mb-3">By Year Level</h4>
              <div className="space-y-2">
                {Object.entries(stats.yearLevels).map(([year, count]) => (
                  <div key={year} className="flex items-center justify-between">
                    <span className="text-sm text-aces-dark-gray">{year}</span>
                    <span className="text-sm font-medium text-aces-black">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Courses */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-aces-black mb-3">By Course</h4>
              <div className="space-y-2">
                {Object.entries(stats.courses).map(([course, count]) => (
                  <div
                    key={course}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm text-aces-dark-gray">
                      {course}
                    </span>
                    <span className="text-sm font-medium text-aces-black">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sections */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-aces-black mb-3">By Section</h4>
              <div className="space-y-2">
                {Object.entries(stats.sections)
                  .slice(0, 5)
                  .map(([section, count]) => (
                    <div
                      key={section}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm text-aces-dark-gray">
                        {section}
                      </span>
                      <span className="text-sm font-medium text-aces-black">
                        {count}
                      </span>
                    </div>
                  ))}
                {Object.keys(stats.sections).length > 5 && (
                  <p className="text-xs text-aces-medium-gray">
                    +{Object.keys(stats.sections).length - 5} more sections
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Participant List */}
          <div>
            <button
              onClick={() =>
                setExpandedSection(
                  expandedSection === "participants" ? null : "participants",
                )
              }
              className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <span className="font-bold text-aces-black">
                Registered Participants ({participants.length})
              </span>
              {expandedSection === "participants" ? (
                <ChevronUp className="w-5 h-5 text-aces-medium-gray" />
              ) : (
                <ChevronDown className="w-5 h-5 text-aces-medium-gray" />
              )}
            </button>

            {expandedSection === "participants" && (
              <div className="mt-2 border border-aces-border-gray rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-aces-dark-gray">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-aces-dark-gray">
                          Student ID
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-aces-dark-gray">
                          Year
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-aces-dark-gray">
                          Section
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-aces-dark-gray">
                          Course
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-aces-border-gray">
                      {participants.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-aces-black">
                            {p.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-aces-medium-gray">
                            {p.studentId || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-aces-medium-gray">
                            {p.yearLevel}
                          </td>
                          <td className="px-4 py-3 text-sm text-aces-medium-gray">
                            {p.section}
                          </td>
                          <td className="px-4 py-3 text-sm text-aces-medium-gray">
                            {p.course}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

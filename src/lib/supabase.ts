import { createClient } from "@supabase/supabase-js";
import type {
  NewsArticle,
  Event,
  Participant,
  Product,
  TeamMember,
} from "@/types";

// Get environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey);

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return (
    supabaseUrl &&
    supabaseKey &&
    supabaseUrl !== "https://hvsrhzdibiulzrmvndmy.supabase.co"
  );
};

// News Articles API
export const newsApi = {
  async getAll(): Promise<NewsArticle[]> {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      const stored = localStorage.getItem("aces_news");
      return stored ? JSON.parse(stored) : [];
    }

    const { data, error } = await supabase
      .from("news_articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching news:", error);
      const stored = localStorage.getItem("aces_news");
      return stored ? JSON.parse(stored) : [];
    }

    return (data || []).map((item) => ({
      id: item.id,
      title: item.title,
      excerpt: item.excerpt,
      content: item.content,
      date: item.date,
      image: item.image,
      featured: item.featured,
      author: item.author,
      category: item.category,
    }));
  },

  async getById(id: string): Promise<NewsArticle | null> {
    if (!isSupabaseConfigured()) {
      const news = JSON.parse(localStorage.getItem("aces_news") || "[]");
      return news.find((n: NewsArticle) => n.id === id) || null;
    }

    const { data, error } = await supabase
      .from("news_articles")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching news by id:", error);
      return null;
    }

    return data
      ? {
          id: data.id,
          title: data.title,
          excerpt: data.excerpt,
          content: data.content,
          date: data.date,
          image: data.image,
          featured: data.featured,
          author: data.author,
          category: data.category,
        }
      : null;
  },

  async create(article: Omit<NewsArticle, "id">): Promise<NewsArticle> {
    const newArticle = {
      ...article,
      id: `news-${Date.now()}`,
    };

    if (!isSupabaseConfigured()) {
      const news = JSON.parse(localStorage.getItem("aces_news") || "[]");
      news.unshift(newArticle);
      localStorage.setItem("aces_news", JSON.stringify(news));
      return newArticle as NewsArticle;
    }

    const { data, error } = await supabase
      .from("news_articles")
      .insert([article])
      .select()
      .single();

    if (error) {
      console.error("Error creating news:", error);
      throw error;
    }

    return data;
  },

  async update(id: string, updates: Partial<NewsArticle>): Promise<void> {
    if (!isSupabaseConfigured()) {
      const news = JSON.parse(localStorage.getItem("aces_news") || "[]");
      const index = news.findIndex((n: NewsArticle) => n.id === id);
      if (index !== -1) {
        news[index] = { ...news[index], ...updates };
        localStorage.setItem("aces_news", JSON.stringify(news));
      }
      return;
    }

    const { error } = await supabase
      .from("news_articles")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      console.error("Error updating news:", error);
      throw error;
    }
  },

  async delete(id: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      const news = JSON.parse(localStorage.getItem("aces_news") || "[]");
      const filtered = news.filter((n: NewsArticle) => n.id !== id);
      localStorage.setItem("aces_news", JSON.stringify(filtered));
      return;
    }

    const { error } = await supabase
      .from("news_articles")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting news:", error);
      throw error;
    }
  },
};

// Events API
export const eventsApi = {
  async getAll(): Promise<Event[]> {
    if (!isSupabaseConfigured()) {
      const stored = localStorage.getItem("aces_events");
      return stored ? JSON.parse(stored) : [];
    }

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching events:", error);
      const stored = localStorage.getItem("aces_events");
      return stored ? JSON.parse(stored) : [];
    }

    return (data || []).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      date: item.date,
      time: item.time,
      venue: item.venue,
      status: item.status,
      month: item.month,
      image: item.image,
      maxParticipants: item.max_participants,
      registeredParticipants: item.registered_participants || [],
    }));
  },

  async getById(id: string): Promise<Event | null> {
    if (!isSupabaseConfigured()) {
      const events = JSON.parse(localStorage.getItem("aces_events") || "[]");
      return events.find((e: Event) => e.id === id) || null;
    }

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching event by id:", error);
      return null;
    }

    return data
      ? {
          id: data.id,
          title: data.title,
          description: data.description,
          date: data.date,
          time: data.time,
          venue: data.venue,
          status: data.status,
          month: data.month,
          image: data.image,
          maxParticipants: data.max_participants,
          registeredParticipants: data.registered_participants || [],
        }
      : null;
  },

  async create(
    event: Omit<Event, "id" | "registeredParticipants">,
  ): Promise<Event> {
    const newEvent = {
      ...event,
      id: `event-${Date.now()}`,
      registeredParticipants: [],
    };

    if (!isSupabaseConfigured()) {
      const events = JSON.parse(localStorage.getItem("aces_events") || "[]");
      events.push(newEvent);
      localStorage.setItem("aces_events", JSON.stringify(events));
      return newEvent as Event;
    }

    const { data, error } = await supabase
      .from("events")
      .insert([{ ...event, registered_participants: [] }])
      .select()
      .single();

    if (error) {
      console.error("Error creating event:", error);
      throw error;
    }

    return {
      ...data,
      maxParticipants: data.max_participants,
      registeredParticipants: data.registered_participants || [],
    };
  },

  async update(id: string, updates: Partial<Event>): Promise<void> {
    if (!isSupabaseConfigured()) {
      const events = JSON.parse(localStorage.getItem("aces_events") || "[]");
      const index = events.findIndex((e: Event) => e.id === id);
      if (index !== -1) {
        events[index] = { ...events[index], ...updates };
        localStorage.setItem("aces_events", JSON.stringify(events));
      }
      return;
    }

    const dbUpdates: Record<string, unknown> = {};
    if (updates.title) dbUpdates.title = updates.title;
    if (updates.description) dbUpdates.description = updates.description;
    if (updates.date) dbUpdates.date = updates.date;
    if (updates.time) dbUpdates.time = updates.time;
    if (updates.venue) dbUpdates.venue = updates.venue;
    if (updates.status) dbUpdates.status = updates.status;
    if (updates.month) dbUpdates.month = updates.month;
    if (updates.image) dbUpdates.image = updates.image;
    if (updates.maxParticipants)
      dbUpdates.max_participants = updates.maxParticipants;

    const { error } = await supabase
      .from("events")
      .update({ ...dbUpdates, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      console.error("Error updating event:", error);
      throw error;
    }
  },

  async delete(id: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      const events = JSON.parse(localStorage.getItem("aces_events") || "[]");
      const filtered = events.filter((e: Event) => e.id !== id);
      localStorage.setItem("aces_events", JSON.stringify(filtered));
      return;
    }

    const { error } = await supabase.from("events").delete().eq("id", id);

    if (error) {
      console.error("Error deleting event:", error);
      throw error;
    }
  },
};

// Participants API
export const participantsApi = {
  async getByEventId(eventId: string): Promise<Participant[]> {
    if (!isSupabaseConfigured()) {
      const events = JSON.parse(localStorage.getItem("aces_events") || "[]");
      const event = events.find((e: Event) => e.id === eventId);
      return event?.registeredParticipants || [];
    }

    const { data, error } = await supabase
      .from("participants")
      .select("*")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching participants:", error);
      return [];
    }

    return (data || []).map((item) => ({
      id: item.id,
      name: item.name,
      email: item.email,
      studentId: item.student_id,
      yearLevel: item.year_level,
      section: item.section,
      course: item.course,
      contactNumber: item.contact_number,
      registeredAt: item.registered_at,
    }));
  },

  async create(participant: Omit<Participant, "id">): Promise<Participant> {
    const newParticipant = {
      ...participant,
      id: `p-${Date.now()}`,
    };

    if (!isSupabaseConfigured()) {
      const events = JSON.parse(localStorage.getItem("aces_events") || "[]");
      const eventIndex = events.findIndex(
        (e: Event) => e.id === participant.eventId,
      );
      if (eventIndex !== -1) {
        if (!events[eventIndex].registeredParticipants) {
          events[eventIndex].registeredParticipants = [];
        }
        events[eventIndex].registeredParticipants.push(newParticipant);
        localStorage.setItem("aces_events", JSON.stringify(events));
      }
      return newParticipant as Participant;
    }

    const { data, error } = await supabase
      .from("participants")
      .insert([
        {
          event_id: participant.eventId,
          name: participant.name,
          email: participant.email,
          student_id: participant.studentId,
          year_level: participant.yearLevel,
          section: participant.section,
          course: participant.course,
          contact_number: participant.contactNumber,
          registered_at: participant.registeredAt,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating participant:", error);
      throw error;
    }

    return {
      id: data.id,
      name: data.name,
      email: data.email,
      studentId: data.student_id,
      yearLevel: data.year_level,
      section: data.section,
      course: data.course,
      contactNumber: data.contact_number,
      registeredAt: data.registered_at,
    };
  },

  async delete(id: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      const events = JSON.parse(localStorage.getItem("aces_events") || "[]");
      events.forEach((event: Event) => {
        if (event.registeredParticipants) {
          event.registeredParticipants = event.registeredParticipants.filter(
            (p) => p.id !== id,
          );
        }
      });
      localStorage.setItem("aces_events", JSON.stringify(events));
      return;
    }

    const { error } = await supabase.from("participants").delete().eq("id", id);

    if (error) {
      console.error("Error deleting participant:", error);
      throw error;
    }
  },
};

// Products API
export const productsApi = {
  async getAll(): Promise<Product[]> {
    if (!isSupabaseConfigured()) {
      const stored = localStorage.getItem("aces_products");
      return stored ? JSON.parse(stored) : [];
    }

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching products:", error);
      const stored = localStorage.getItem("aces_products");
      return stored ? JSON.parse(stored) : [];
    }

    return data || [];
  },

  async create(product: Omit<Product, "id">): Promise<Product> {
    const newProduct = {
      ...product,
      id: `prod-${Date.now()}`,
    };

    if (!isSupabaseConfigured()) {
      const products = JSON.parse(
        localStorage.getItem("aces_products") || "[]",
      );
      products.push(newProduct);
      localStorage.setItem("aces_products", JSON.stringify(products));
      return newProduct as Product;
    }

    const { data, error } = await supabase
      .from("products")
      .insert([product])
      .select()
      .single();

    if (error) {
      console.error("Error creating product:", error);
      throw error;
    }

    return data;
  },

  async update(id: string, updates: Partial<Product>): Promise<void> {
    if (!isSupabaseConfigured()) {
      const products = JSON.parse(
        localStorage.getItem("aces_products") || "[]",
      );
      const index = products.findIndex((p: Product) => p.id === id);
      if (index !== -1) {
        products[index] = { ...products[index], ...updates };
        localStorage.setItem("aces_products", JSON.stringify(products));
      }
      return;
    }

    const { error } = await supabase
      .from("products")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      console.error("Error updating product:", error);
      throw error;
    }
  },

  async delete(id: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      const products = JSON.parse(
        localStorage.getItem("aces_products") || "[]",
      );
      const filtered = products.filter((p: Product) => p.id !== id);
      localStorage.setItem("aces_products", JSON.stringify(filtered));
      return;
    }

    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      console.error("Error deleting product:", error);
      throw error;
    }
  },
};

// Team Members API
export const teamApi = {
  async getAll(): Promise<TeamMember[]> {
    if (!isSupabaseConfigured()) {
      const stored = localStorage.getItem("aces_team");
      return stored ? JSON.parse(stored) : [];
    }

    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching team:", error);
      const stored = localStorage.getItem("aces_team");
      return stored ? JSON.parse(stored) : [];
    }

    return (data || []).map((item) => ({
      id: item.id,
      name: item.name,
      position: item.position,
      image: item.image,
      department: item.department,
    }));
  },

  async getByDepartment(
    department: "officers" | "department",
  ): Promise<TeamMember[]> {
    if (!isSupabaseConfigured()) {
      const team = JSON.parse(localStorage.getItem("aces_team") || "[]");
      return team.filter((m: TeamMember) => m.department === department);
    }

    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .eq("department", department)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching team by department:", error);
      return [];
    }

    return (data || []).map((item) => ({
      id: item.id,
      name: item.name,
      position: item.position,
      image: item.image,
      department: item.department,
    }));
  },

  async create(member: Omit<TeamMember, "id">): Promise<TeamMember> {
    const newMember = {
      ...member,
      id: `team-${Date.now()}`,
    };

    if (!isSupabaseConfigured()) {
      const team = JSON.parse(localStorage.getItem("aces_team") || "[]");
      team.push(newMember);
      localStorage.setItem("aces_team", JSON.stringify(team));
      return newMember as TeamMember;
    }

    const { data, error } = await supabase
      .from("team_members")
      .insert([member])
      .select()
      .single();

    if (error) {
      console.error("Error creating team member:", error);
      throw error;
    }

    return {
      id: data.id,
      name: data.name,
      position: data.position,
      image: data.image,
      department: data.department,
    };
  },

  async update(id: string, updates: Partial<TeamMember>): Promise<void> {
    if (!isSupabaseConfigured()) {
      const team = JSON.parse(localStorage.getItem("aces_team") || "[]");
      const index = team.findIndex((m: TeamMember) => m.id === id);
      if (index !== -1) {
        team[index] = { ...team[index], ...updates };
        localStorage.setItem("aces_team", JSON.stringify(team));
      }
      return;
    }

    const { error } = await supabase
      .from("team_members")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      console.error("Error updating team member:", error);
      throw error;
    }
  },

  async delete(id: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      const team = JSON.parse(localStorage.getItem("aces_team") || "[]");
      const filtered = team.filter((m: TeamMember) => m.id !== id);
      localStorage.setItem("aces_team", JSON.stringify(filtered));
      return;
    }

    const { error } = await supabase.from("team_members").delete().eq("id", id);

    if (error) {
      console.error("Error deleting team member:", error);
      throw error;
    }
  },
};

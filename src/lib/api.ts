import { supabase } from "./supabase";
import type { NewsArticle, Event, Product, TeamMember } from "@/types";

export const newsApi = {
  async getAll(): Promise<NewsArticle[]> {
    const { data, error } = await supabase
      .from("news_articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data ?? []).map((item) => ({
      ...item,
    }));
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from("news_articles")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data;
  },

  async create(data: Partial<NewsArticle>) {
    const { error } = await supabase.from("news_articles").insert([data]);

    if (error) throw error;
  },

  async update(id: string, data: Partial<NewsArticle>) {
    const { error } = await supabase
      .from("news_articles")
      .update(data)
      .eq("id", id);

    if (error) throw error;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from("news_articles")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },
};

export const eventsApi = {
  async getAll(): Promise<Event[]> {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data ?? []).map((item) => ({
      ...item,
      maxParticipants: item.max_participants,
    }));
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;

    return {
      ...data,
      maxParticipants: data.max_participants,
    };
  },

  async create(data: Partial<Event>) {
    const { maxParticipants, ...rest } = data;
    const normalizedMaxParticipants =
      typeof maxParticipants === "string"
        ? Number(maxParticipants)
        : maxParticipants;

    const { error } = await supabase.from("events").insert([
      {
        ...rest,
        max_participants: normalizedMaxParticipants,
      },
    ]);

    if (error) throw error;
  },

  async update(id: string, data: Partial<Event>) {
    const { maxParticipants, ...rest } = data;
    const normalizedMaxParticipants =
      typeof maxParticipants === "string"
        ? Number(maxParticipants)
        : maxParticipants;

    const { error } = await supabase
      .from("events")
      .update({
        ...rest,
        max_participants: normalizedMaxParticipants,
      })
      .eq("id", id);

    if (error) throw error;
  },

  async delete(id: string) {
    const { error } = await supabase.from("events").delete().eq("id", id);

    if (error) throw error;
  },

  async getParticipants(eventId: string) {
    const { data, error } = await supabase
      .from("participants")
      .select("*")
      .eq("event_id", eventId);

    if (error) throw error;
    return data ?? [];
  },
};

export const productsApi = {
  async getAll(): Promise<Product[]> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data ?? [];
  },
};

export const teamApi = {
  async getAll(): Promise<TeamMember[]> {
    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) throw error;

    return data ?? [];
  },
};

export const contactApi = {
  create: async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    contactNumber?: string;
    message: string;
  }) => {
    const { error } = await supabase.from("contact_messages").insert({
      first_name: payload.firstName,
      last_name: payload.lastName,
      email: payload.email,
      contact_number: payload.contactNumber,
      message: payload.message,
    });

    if (error) throw error;
  },
};

export const homepageApi = {
  getAll: async () => {
    const { data, error } = await supabase
      .from("homepage_slides")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw error;

    return data;
  },
};

export const participantsApi = {
  getByEvent: async (eventId: string) => {
    const { data, error } = await supabase
      .from("participants")
      .select("*")
      .eq("event_id", eventId);

    if (error) throw error;

    return data.map((p) => ({
      id: p.id,
      eventId: p.event_id,
      name: p.name,
      email: p.email,
      studentId: p.student_id,
      yearLevel: p.year_level,
      section: p.section,
      course: p.course,
      contactNumber: p.contact_number,
      registeredAt: p.registered_at,
    }));
  },
};

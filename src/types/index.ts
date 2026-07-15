export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  image: string;
  featured: boolean;
  author?: string;
  category?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  status: "upcoming" | "concluded" | "ongoing";
  month: string;
  image?: string;
  maxParticipants?: number;
  registeredParticipants?: Participant[];
}

export interface Participant {
  id: string;
  eventId?: string;
  name: string;
  email: string;
  studentId?: string;
  yearLevel: string;
  section: string;
  course: string;
  contactNumber?: string;
  registeredAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number | null;
  date: string;
  image: string;
  available: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  image: string;
  department: "officers" | "department";
}

export interface ContactMessage {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  contact_number?: string;
  message: string;
  status: "unread" | "read" | "replied";
  created_at: string;
}

export interface HomepageSlide {
  id: string;
  caption: string;
  image: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

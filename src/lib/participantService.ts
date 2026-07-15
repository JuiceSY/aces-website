import { supabase } from "@/lib/supabase";

interface RegisterPayload {
  eventId: string;
  name: string;
  email: string;
  studentId?: string;
  yearLevel: string;
  section: string;
  course: string;
  contactNumber?: string;
}

export async function registerParticipant(payload: RegisterPayload) {
  const {
    eventId,
    name,
    email,
    studentId,
    yearLevel,
    section,
    course,
    contactNumber,
  } = payload;

  const { data: existing, error: checkError } = await supabase
    .from("participants")
    .select("id")
    .eq("event_id", eventId)
    .or(`email.eq.${email},student_id.eq.${studentId || ""}`)
    .maybeSingle();

  if (checkError) throw checkError;

  if (existing) {
    return {
      success: false,
      message: "You are already registered for this event.",
    };
  }

  const { error: insertError } = await supabase.from("participants").insert([
    {
      event_id: eventId,
      name,
      email,
      student_id: studentId || null,
      year_level: yearLevel,
      section,
      course,
      contact_number: contactNumber || null,
      registered_at: new Date().toISOString(),
    },
  ]);

  if (insertError) throw insertError;

  return { success: true };
}

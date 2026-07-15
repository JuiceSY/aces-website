import { useState } from "react";
import { X, CheckCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface RegistrationModalProps {
  eventId: string;
  eventTitle: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function RegistrationModal({
  eventId,
  eventTitle,
  onClose,
  onSuccess,
}: RegistrationModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    studentId: "",
    yearLevel: "",
    section: "",
    course: "BSCpE",
    contactNumber: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { data: existing, error: checkError } = await supabase
        .from("participants")
        .select("id")
        .eq("event_id", eventId)
        .or(
          formData.studentId.trim() !== ""
            ? `email.eq.${formData.email},student_id.eq.${formData.studentId}`
            : `email.eq.${formData.email}`,
        )
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        alert("You are already registered for this event.");
        setIsSubmitting(false);
        return;
      }

      const { error: insertError } = await supabase
        .from("participants")
        .insert([
          {
            event_id: eventId,
            name: formData.name,
            email: formData.email,
            student_id: formData.studentId || null,
            year_level: formData.yearLevel,
            section: formData.section,
            course: formData.course,
            contact_number: formData.contactNumber || null,
            registered_at: new Date().toISOString(),
          },
        ]);

      if (insertError) throw insertError;

      setIsSubmitting(false);
      setIsSuccess(true);

      setTimeout(() => {
        onSuccess();
      }, 1500);
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center animate-scale-in">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="font-heading text-xl font-bold text-aces-black mb-2">
            Registration Successful!
          </h3>
          <p className="text-aces-medium-gray">
            You have successfully registered for {eventTitle}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-aces-border-gray">
          <div>
            <h3 className="font-heading text-xl font-bold text-aces-black">
              Event Registration
            </h3>
            <p className="text-sm text-aces-medium-gray">{eventTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray bg-aces-light-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                placeholder="Juan Dela Cruz"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray bg-aces-light-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                placeholder="juan@dlsl.edu.ph"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                Student ID
              </label>
              <input
                type="text"
                name="studentId"
                value={formData.studentId}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray bg-aces-light-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                placeholder="2021-00001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                Contact Number
              </label>
              <input
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray bg-aces-light-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                placeholder="09123456789"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                Year Level *
              </label>
              <select
                name="yearLevel"
                value={formData.yearLevel}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray bg-aces-light-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
              >
                <option value="">Select</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="5th Year">5th Year</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                Section *
              </label>
              <input
                type="text"
                name="section"
                value={formData.section}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray bg-aces-light-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
                placeholder="CpE-301"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-aces-dark-gray mb-1">
                Course *
              </label>
              <select
                name="course"
                value={formData.course}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-aces-border-gray bg-aces-light-gray focus:outline-none focus:border-aces-green focus:ring-2 focus:ring-aces-green/20"
              >
                <option value="BSCpE">BSCpE</option>
                <option value="BSEE">BSEE</option>
                <option value="BSME">BSME</option>
                <option value="BSCE">BSCE</option>
              </select>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-aces-black text-white font-medium rounded-xl transition-all duration-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Registering...
                </>
              ) : (
                "Complete Registration"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

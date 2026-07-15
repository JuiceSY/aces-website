import { useState, useEffect, useRef } from "react";
import { teamApi } from "@/lib/api";
import type { TeamMember } from "@/types";

export default function AboutPage() {
  const [activeTab, setActiveTab] = useState<"officers" | "department">(
    "officers",
  );
  const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const loadTeam = async () => {
      try {
        const data = await teamApi.getAll();
        setTeamMembers(data);
      } catch (error) {
        console.error("Error loading team members:", error);
      }
    };

    loadTeam();
  }, []);

  const currentMembers = teamMembers.filter((m) => m.department === activeTab);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number(entry.target.getAttribute("data-index"));
          if (entry.isIntersecting) {
            setVisibleCards((prev) => new Set([...prev, index]));
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -50px 0px" },
    );

    cardRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [currentMembers]);

  return (
    <section
      ref={sectionRef}
      className="min-h-screen bg-white hexagon-bg pt-28 pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center mb-10">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-aces-black mb-6">
            Get to know more about us!
          </h2>

          {/* Tab Switcher */}
          <div className="inline-flex bg-aces-light-gray rounded-full p-1">
            <button
              onClick={() => setActiveTab("officers")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeTab === "officers"
                  ? "bg-black text-white"
                  : "text-aces-dark-gray hover:text-black"
              }`}
            >
              ACES Officers
            </button>
            <button
              onClick={() => setActiveTab("department")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeTab === "department"
                  ? "bg-black text-white"
                  : "text-aces-dark-gray hover:text-black"
              }`}
            >
              CpE Department
            </button>
          </div>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentMembers.map((member, index) => (
            <div
              key={member.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              data-index={index}
              className={`group relative rounded-2xl overflow-hidden shadow-card transition-all duration-500 hover:shadow-card-hover hover:-translate-y-2 ${
                visibleCards.has(index)
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-12"
              }`}
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              {/* Image */}
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="font-heading font-bold text-white text-lg leading-tight mb-1">
                  {member.name}
                </h3>
                <p className="text-white/80 text-sm">{member.position}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

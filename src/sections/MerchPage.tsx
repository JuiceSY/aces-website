import { useState, useEffect, useRef } from "react";
import { Calendar, ShoppingBag } from "lucide-react";
import { productsApi } from "@/lib/api";
import type { Product } from "@/types";

export default function MerchPage() {
  const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());
  const [isTitleVisible, setIsTitleVisible] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await productsApi.getAll();
        setProducts(data);
      } catch (error) {
        console.error("Error loading products:", error);
      }
    };

    loadProducts();
  }, []);

  useEffect(() => {
    const titleObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsTitleVisible(true);
        }
      },
      { threshold: 0.5 },
    );

    const cardObserver = new IntersectionObserver(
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

    if (titleRef.current) {
      titleObserver.observe(titleRef.current);
    }

    cardRefs.current.forEach((ref) => {
      if (ref) cardObserver.observe(ref);
    });

    return () => {
      titleObserver.disconnect();
      cardObserver.disconnect();
    };
  }, [products]);

  if (products.length === 0) {
    return (
      <section className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-aces-green border-t-transparent rounded-full animate-spin" />
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="min-h-screen bg-white hexagon-bg pt-28 pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div ref={titleRef} className="text-center mb-12">
          <h2
            className={`font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-aces-black transition-all duration-700 ${
              isTitleVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
          >
            ACES MERCH
          </h2>
          <div
            className={`w-24 h-1 bg-aces-green mx-auto mt-4 rounded-full transition-all duration-700 delay-300 ${
              isTitleVisible ? "opacity-100 w-24" : "opacity-0 w-0"
            }`}
          />
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {products.map((product, index) => (
            <div
              key={product.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              data-index={index}
              className={`group bg-white rounded-2xl overflow-hidden shadow-card transition-all duration-500 hover:shadow-card-hover hover:-translate-y-2 flex flex-col h-full ${
                visibleCards.has(index)
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 translate-x-12"
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              {/* Product Image */}
              <div className="aspect-[3/2] overflow-hidden flex-shrink-0">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Product Info */}
              <div className="p-5 flex flex-col flex-grow">
                {/* Date */}
                <div className="flex items-center gap-2 text-aces-medium-gray text-sm mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>{product.date}</span>
                </div>

                {/* Name */}
                <h3 className="font-heading font-bold text-aces-black text-lg mb-2">
                  {product.name}
                </h3>

                {/* Description */}
                <p className="text-aces-medium-gray text-sm line-clamp-4 mb-4">
                  {product.description}
                </p>

                {/* Price & Button */}
                <div className="flex items-center justify-between mt-auto">
                  {product.price ? (
                    <span className="font-heading font-bold text-xl text-aces-black">
                      ₱{product.price}
                    </span>
                  ) : (
                    <span></span>
                  )}
                  <button className="flex items-center gap-2 px-4 py-2 bg-aces-black text-white text-sm font-medium rounded-full transition-all duration-300 hover:bg-aces-green hover:scale-105">
                    <ShoppingBag className="w-3 h-3" />
                    See More
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const API_URL = "https://apple-gadgets-ui-backend.vercel.app";

// ==========================================
// CATEGORY CONFIGURATION
// ==========================================

// Special PC = Desktop category, offer products only
// Other categories = PC Components, all products

const categories = [
  {
    label: "Special PC",
    slug: "desktop-offer",
    source: "desktop",
    offerOnly: true,
  },
  {
    label: "Motherboard",
    slug: "motherboard",
    source: "pc-components",
  },
  {
    label: "Processor",
    slug: "processor",
    source: "pc-components",
  },
  {
    label: "Graphics Card",
    slug: "graphics-card",
    source: "pc-components",
  },
  {
    label: "SSD",
    slug: "ssd",
    source: "pc-components",
  },
  {
    label: "RAM",
    slug: "ram",
    source: "pc-components",
  },
  {
    label: "CPU Cooler",
    slug: "cpu-cooler",
    source: "pc-components",
  },
  {
    label: "Power Supply",
    slug: "power-supply",
    source: "pc-components",
  },
  {
    label: "Monitor",
    slug: "monitor",
    source: "pc-components",
  },
  {
    label: "Casing",
    slug: "casing",
    source: "pc-components",
  },
  {
    label: "Mouse",
    slug: "mouse",
    source: "pc-components",
  },
  {
    label: "Keyboard",
    slug: "keyboard",
    source: "pc-components",
  },
];

const formatPrice = (price) =>
  `৳ ${Number(price || 0).toLocaleString("en-US")}`;

// ==========================================
// FETCH PRODUCTS
// ==========================================

async function fetchCategory(category, signal) {
  const url = new URL(`${API_URL}/products/desktop-products`);

  // Category slug
  url.searchParams.set("category", category.slug);

  // Limit
  url.searchParams.set("limit", "12");

  // Only Special PC gets offer=true
  if (category.offerOnly) {
    url.searchParams.set("offer", "true");
  }

  const response = await fetch(url.toString(), {
    signal,
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  const data = await response.json();

  return Array.isArray(data.products)
    ? data.products
    : Array.isArray(data.data)
      ? data.data
      : [];
}

// ==========================================
// PRODUCT IMAGE
// ==========================================

function getImage(product) {
  if (Array.isArray(product?.images)) {
    const image = product.images.find(
      (item) => typeof item === "string" && item.trim()
    );

    if (image) return image;
  }

  if (typeof product?.image === "string" && product.image.trim()) {
    return product.image;
  }

  return "/placeholder.png";
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function SpecialPCSlider() {
  const [activeCategory, setActiveCategory] = useState(
    "desktop-offer"
  );

  const [productsByCategory, setProductsByCategory] = useState({});
  const [reloadKey, setReloadKey] = useState(0);

  // ========================================
  // FETCH ALL CATEGORIES
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    const loadCategories = async () => {
      await Promise.all(
        categories.map(async (category) => {
          try {
            const products = await fetchCategory(
              category,
              controller.signal
            );

            if (!controller.signal.aborted) {
              setProductsByCategory((previous) => ({
                ...previous,
                [category.slug]: products,
              }));
            }
          } catch (error) {
            if (controller.signal.aborted) return;

            console.error(
              `${category.label} fetch error:`,
              error
            );

            setProductsByCategory((previous) => ({
              ...previous,
              [category.slug]: null,
            }));
          }
        })
      );
    };

    loadCategories();

    return () => {
      controller.abort();
    };
  }, [reloadKey]);

  // ========================================
  // CURRENT CATEGORY DATA
  // ========================================

  const current = productsByCategory[activeCategory];

  const loading = current === undefined;
  const error = current === null;
  const products = Array.isArray(current) ? current : [];

  // ========================================
  // RETRY
  // ========================================

  const retry = () => {
    setProductsByCategory({});
    setReloadKey((previous) => previous + 1);
  };

  // ========================================
  // UI
  // ========================================

  return (
    <section className="w-full overflow-hidden bg-white py-6 sm:py-8">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">

        {/* HEADER */}

        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="text-gray-950">AG </span>

            <span className="bg-gradient-to-r from-red-500 via-orange-400 to-purple-600 bg-clip-text text-transparent">
              Computers
            </span>
          </h2>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <button
              type="button"
              aria-label="Previous products"
              className="ag-pc-prev flex h-8 w-8 items-center justify-center rounded-full border border-gray-400 text-gray-700 transition hover:bg-gray-100"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              aria-label="Next products"
              className="ag-pc-next flex h-8 w-8 items-center justify-center rounded-full bg-black text-white transition hover:bg-orange-500"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* CATEGORY PILLS */}

        <div className="mb-10 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((category) => {
            const active =
              activeCategory === category.slug;

            return (
              <button
                key={category.slug}
                type="button"
                onClick={() =>
                  setActiveCategory(category.slug)
                }
                className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        {/* LOADING */}

        {loading && (
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-[355px] min-w-[220px] flex-1 animate-pulse rounded-[20px] bg-gray-100"
              />
            ))}
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="py-12 text-center text-sm text-red-500">
            প্রোডাক্ট লোড করা যায়নি।

            <button
              type="button"
              onClick={retry}
              className="ml-3 underline"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        )}

        {/* EMPTY */}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-xl bg-gray-50 py-12 text-center text-gray-500">
            এই ক্যাটাগরিতে কোনো প্রোডাক্ট পাওয়া যায়নি।
          </div>
        )}

        {/* PRODUCTS */}

        {!loading && !error && products.length > 0 && (
          <Swiper
            key={activeCategory}
            modules={[Navigation, Pagination, Autoplay]}
            navigation={{
              prevEl: ".ag-pc-prev",
              nextEl: ".ag-pc-next",
            }}
            pagination={{ clickable: true }}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            spaceBetween={16}
            slidesPerView={1.3}
            breakpoints={{
              480: {
                slidesPerView: 2,
                spaceBetween: 16,
              },
              640: {
                slidesPerView: 2.5,
                spaceBetween: 16,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 16,
              },
              1024: {
                slidesPerView: 4,
                spaceBetween: 16,
              },
              1280: {
                slidesPerView: 4.8,
                spaceBetween: 16,
              },
            }}
            className="ag-computer-swiper !pb-10"
          >
            {products.map((product) => {
              const price = Number(product.price) || 0;

              const discountPrice =
                product.discountPrice != null
                  ? Number(product.discountPrice)
                  : price;

              const hasDiscount =
                discountPrice > 0 &&
                discountPrice < price;

              const imageSrc = getImage(product);

              return (
                <SwiperSlide
                  key={product._id || product.id || product.slug}
                  className="h-auto"
                >
                  <Link
                    href={`/Product/${product.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    {/* IMAGE */}

                    <div className="relative flex aspect-square items-center justify-center overflow-hidden p-3 sm:p-4">
                      <img
                        src={imageSrc}
                        alt={product.name || "PC Component"}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src =
                            "/placeholder.png";
                        }}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    {/* DETAILS */}

                    <div className="flex flex-1 flex-col px-4 pb-4">
                      <h3 className="mb-2 line-clamp-2 min-h-[48px] text-base font-semibold leading-6 text-gray-900">
                        {product.name}
                      </h3>

                      <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-lg font-bold text-gray-950">
                          {formatPrice(
                            hasDiscount
                              ? discountPrice
                              : price
                          )}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        {hasDiscount && (
                          <>
                            <span className="text-sm text-gray-500 line-through">
                              {formatPrice(price)}
                            </span>

                            <span className="rounded-full bg-green-100 px-3 py-1 text-[11px] font-medium text-green-700">
                              {formatPrice(
                                price - discountPrice
                              )} OFF
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
              );
            })}
          </Swiper>
        )}
      </div>

      {/* SWIPER STYLING */}

      <style jsx global>{`
        .ag-computer-swiper .swiper-pagination {
          bottom: 0;
        }

        .ag-computer-swiper .swiper-pagination-bullet {
          background: #d1d5db;
          opacity: 1;
        }

        .ag-computer-swiper .swiper-pagination-bullet-active {
          background: #000;
        }

        .ag-computer-swiper .swiper-button-next,
        .ag-computer-swiper .swiper-button-prev {
          display: none;
        }
      `}</style>
    </section>
  );
}

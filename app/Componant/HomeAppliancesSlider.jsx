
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

// ============================================
// HOME APPLIANCES CATEGORIES
// ============================================

const categories = [
  {
    label: "Hot Deals",
    slug: null,
    offerOnly: true,
  },
  {
    label: "Air Fryer",
    slug: "air-fryer",
  },
  {
    label: "Induction Cooker",
    slug: "induction-cooker",
  },
  {
    label: "Mixer Grinder & Blender",
    slug: "mixer-grinder-blender",
  },
  {
    label: "Microwave Oven",
    slug: "microwave-oven",
  },
  {
    label: "TV",
    slug: "tv",
  },
  {
    label: "Air Conditioner",
    slug: "air-conditioner",
  },
  {
    label: "Washing Machine",
    slug: "washing-machine",
  },
  {
    label: "Power Station",
    slug: "power-station",
  },
];

// ============================================
// PRICE FORMAT
// ============================================

const formatPrice = (price) =>
  `৳ ${Number(price || 0).toLocaleString("en-US")}`;

// ============================================
// FETCH APPLIANCES PRODUCTS
// ============================================

async function fetchCategory(category, signal) {
  const url = new URL(`${API_URL}/products/desktop-products`);

  // Only Appliances products
  url.searchParams.set("mainCategory", "appliances");
  url.searchParams.set("limit", "12");

  // Category filter
  if (category.slug) {
    url.searchParams.set("category", category.slug);
  }

  // Hot Deals filter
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

// ============================================
// PRODUCT IMAGE
// ============================================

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

// ============================================
// HOME APPLIANCES SLIDER
// ============================================

export default function HomeAppliancesSlider() {
  const [activeCategory, setActiveCategory] = useState("hot-deals");
  const [productsByCategory, setProductsByCategory] = useState({});
  const [reloadKey, setReloadKey] = useState(0);

  // ==========================================
  // LOAD CATEGORY PRODUCTS
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    const loadCategories = async () => {
      const results = await Promise.all(
        categories.map(async (category, index) => {
          try {
            const products = await fetchCategory(
              category,
              controller.signal
            );

            return [index === 0 ? "hot-deals" : category.slug, products];
          } catch (error) {
            if (controller.signal.aborted) return null;

            console.error(
              `${category.label} fetch error:`,
              error
            );

            return [index === 0 ? "hot-deals" : category.slug, null];
          }
        })
      );

      if (controller.signal.aborted) return;

      setProductsByCategory((previous) => ({
        ...previous,
        ...Object.fromEntries(results.filter(Boolean)),
      }));
    };

    loadCategories();

    return () => controller.abort();
  }, [reloadKey]);

  // ==========================================
  // CURRENT CATEGORY
  // ==========================================

  const current = productsByCategory[activeCategory];

  const loading = current === undefined;
  const error = current === null;
  const products = Array.isArray(current) ? current : [];

  // ==========================================
  // RETRY
  // ==========================================

  const retry = () => {
    setProductsByCategory({});
    setReloadKey((previous) => previous + 1);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <section className="w-full overflow-hidden bg-white py-6 sm:py-8">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">

        {/* HEADER */}

        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="text-gray-950">Home </span>

            <span className="bg-gradient-to-r from-red-500 via-orange-400 to-purple-600 bg-clip-text text-transparent">
              Appliances
            </span>
          </h2>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <button
              type="button"
              aria-label="Previous products"
              className="ag-appliance-prev flex h-8 w-8 items-center justify-center rounded-full border border-gray-400 text-gray-700 transition hover:bg-gray-100"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              aria-label="Next products"
              className="ag-appliance-next flex h-8 w-8 items-center justify-center rounded-full bg-black text-white transition hover:bg-orange-500"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* CATEGORY PILLS */}

        <div className="mb-10 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((category, index) => {
            const categoryKey =
              index === 0 ? "hot-deals" : category.slug;

            const active = activeCategory === categoryKey;

            return (
              <button
                key={categoryKey}
                type="button"
                onClick={() => setActiveCategory(categoryKey)}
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
            এই ক্যাটাগরিতে কোনো Appliances প্রোডাক্ট পাওয়া যায়নি।
          </div>
        )}

        {/* PRODUCTS */}

        {!loading && !error && products.length > 0 && (
          <Swiper
            key={activeCategory}
            modules={[Navigation, Pagination, Autoplay]}
            navigation={{
              prevEl: ".ag-appliance-prev",
              nextEl: ".ag-appliance-next",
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
            className="ag-appliance-swiper !pb-10"
          >
            {products.map((product) => {
              const price = Number(product.price) || 0;

              const discountPrice =
                product.discountPrice != null
                  ? Number(product.discountPrice)
                  : price;

              const hasDiscount =
                discountPrice > 0 && discountPrice < price;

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
                        alt={product.name || "Home Appliance"}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = "/placeholder.png";
                        }}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    {/* DETAILS */}

                    <div className="flex flex-1 flex-col px-4 pb-4">
                      <h3 className="mb-2 line-clamp-2 min-h-[48px] text-base font-semibold leading-6 text-gray-900">
                        {product.name}
                      </h3>

                      {/* PRICE */}

                      <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-lg font-bold text-gray-950">
                          {formatPrice(
                            hasDiscount ? discountPrice : price
                          )}
                        </span>
                      </div>

                      {/* DISCOUNT */}

                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        {hasDiscount && (
                          <>
                            <span className="text-sm text-gray-500 line-through">
                              {formatPrice(price)}
                            </span>

                            <span className="rounded-full bg-green-100 px-3 py-1 text-[11px] font-medium text-green-700">
                              {formatPrice(price - discountPrice)} OFF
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
        .ag-appliance-swiper .swiper-pagination {
          bottom: 0;
        }

        .ag-appliance-swiper .swiper-pagination-bullet {
          background: #d1d5db;
          opacity: 1;
        }

        .ag-appliance-swiper .swiper-pagination-bullet-active {
          background: #000;
        }

        .ag-appliance-swiper .swiper-button-next,
        .ag-appliance-swiper .swiper-button-prev {
          display: none;
        }
      `}</style>
    </section>
  );
}

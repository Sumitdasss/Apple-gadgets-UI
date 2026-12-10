"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_BASE = "https://apple-gadgets-ui-backend.vercel.app";

// =========================================
// IMAGE HELPERS
// =========================================


const getCategoryImage = (category) => {
  const value =
    category?.image ||
    category?.imageUrl ||
    category?.thumbnail ||
    category?.icon ||
    "";

  return typeof value === "string" ? value.trim() : "";
};

// ছবি না থাকলে বা লোড না হলে নামের প্রথম অক্ষর দেখানো হবে
const getInitial = (name) =>
  String(name || "C")
    .trim()
    .charAt(0)
    .toUpperCase();

// =========================================
// PROMISE CACHE
// =========================================
// Component er baire thake, tai route change holeo muche jay na
const CACHE_TIME = 5 * 60 * 1000; // 5 minutes
let categoriesPromise = null;
let cachedCategories = null;
let cachedAt = 0;

// =========================================
// NORMALIZE CATEGORY DATA
// =========================================
const normalizeCategories = (data) => {
  if (Array.isArray(data?.categories)) return data.categories;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.mainCategories)) return data.mainCategories;
  if (Array.isArray(data?.tree)) return data.tree;

  return [];
};

const fetchCategories = async () => {
  const endpoint = `${API_BASE}/category/tree`;

  const response = await fetch(endpoint, {
    method: "GET",
    cache: "no-store",
  });

  const text = await response.text();

  if (!response.ok) {
    console.error("Category API error:", response.status, text);
    throw new Error(`Category API returned ${response.status}`);
  }

  let data;

  try {
    data = JSON.parse(text);
  } catch (jsonError) {
    console.error("Category API did not return JSON:", text);
    throw new Error("Category API returned invalid JSON");
  }

  const list = normalizeCategories(data);

  // Featured section এ MAIN category গুলো দেখানো হবে
  let rootCategories = [];

  if (Array.isArray(data?.mainCategories)) {
    rootCategories = data.mainCategories;
  } else if (Array.isArray(data?.tree)) {
    rootCategories = data.tree;
  } else {
    const getParentId = (item) => {
      if (!item) return null;

      return (
        item.parent?._id ||
        item.parent?.id ||
        item.parent ||
        item.mainCategory?._id ||
        item.mainCategory?.id ||
        item.mainCategory ||
        null
      );
    };

    rootCategories = list.filter((item) => !getParentId(item));
  }

  // অকেজো entry বাদ
  rootCategories = rootCategories.filter(
    (item) => item && (item._id || item.id || item.name || item.title),
  );

  // duplicate বাদ
  const uniqueCategories = [];
  const seen = new Set();

  for (const category of rootCategories) {
    const id =
      category._id || category.id || category.slug || category.name;

    const key = String(id).trim().toLowerCase();

    if (!seen.has(key)) {
      seen.add(key);
      uniqueCategories.push(category);
    }
  }

  cachedCategories = uniqueCategories;
  cachedAt = Date.now();

  return uniqueCategories;
};

function getCategories() {
  const isExpired = cachedAt && Date.now() - cachedAt > CACHE_TIME;

  if (!categoriesPromise || isExpired) {
    cachedAt = 0;

    categoriesPromise = fetchCategories().catch((error) => {
      categoriesPromise = null; // fail hole porer bar abar try korbe
      throw error;
    });
  }

  return categoriesPromise;
}

export default function FeaturedCategories() {
  const [categories, setCategories] = useState(() => cachedCategories || []);
  const [loading, setLoading] = useState(() => !cachedCategories);

  // যে category গুলোর ছবি লোড হয়নি তাদের key এখানে থাকবে
  const [failedImages, setFailedImages] = useState({});

  // =========================================
  // SLUG GENERATOR
  // =========================================
  const makeSlug = (item) => {
    if (!item) return "";

    if (item.slug) {
      return item.slug;
    }

    const name = item.name || item.title || item.label || "";

    return String(name)
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  // =========================================
  // LOAD CATEGORIES
  // =========================================
  useEffect(() => {
    let active = true;

    getCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch((error) => {
        // fail hole purono data (thakle) screen e thekei jabe
        console.error("Featured categories loading error:", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // =========================================
  // UI
  // =========================================
  return (
    <section className="w-full bg-white py-12 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-[1450px] px-5 sm:px-8 lg:px-10">
        {/* Heading */}
        <div className="mb-10 sm:mb-12 lg:mb-14">
          <h2 className="text-[32px] font-bold tracking-tight text-[#171717] sm:text-[40px] lg:text-[46px]">
            Featured{" "}
            <span className="bg-gradient-to-r from-[#ff4b2b] via-[#ff8a2f] to-[#6a20ff] bg-clip-text text-transparent">
              Categories
            </span>
          </h2>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Explore our most popular collections
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 lg:gap-x-6 lg:gap-y-12">
            {Array.from({ length: 16 }).map((_, index) => (
              <div key={index} className="flex flex-col items-center">
                <div className="h-[76px] w-[76px] animate-pulse rounded-2xl bg-gray-100 sm:h-[88px] sm:w-[88px]" />

                <div className="mt-4 h-3.5 w-20 animate-pulse rounded-full bg-gray-100" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          /* Empty State */
          <div className="py-16 text-center">
            <p className="text-sm text-gray-400">No categories found</p>
          </div>
        ) : (
          /* Categories Grid */
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 lg:gap-x-6 lg:gap-y-12">
            {categories.map((category) => {
              const categoryId =
                category._id || category.id || category.slug || category.name;

              const categoryName =
                category.name || category.title || category.label || "Category";

              const slug = makeSlug(category);
              const imageUrl = getCategoryImage(category);
              const showImage = Boolean(imageUrl) && !failedImages[categoryId];

              return (
                <Link
                  key={categoryId}
                  href={`/category/${slug}`}
                  className="group flex flex-col items-center text-center"
                >
                  {/* Image Container */}
                  <div className="relative flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-2xl bg-gray-50 ring-1 ring-gray-100 transition-all duration-300 group-hover:bg-white group-hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] group-hover:ring-[#ff4b2b]/20 sm:h-[88px] sm:w-[88px]">
                    {showImage ? (
                      <img
                        src={imageUrl}
                        alt={categoryName}
                        className="h-[70%] w-[70%] object-contain transition-transform duration-300 group-hover:scale-110"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => {
                          console.warn(
                            `Category image failed to load (${categoryName}):`,
                            imageUrl,
                          );

                          setFailedImages((prev) => ({
                            ...prev,
                            [categoryId]: true,
                          }));
                        }}
                      />
                    ) : (
                      <span className="text-2xl font-bold text-gray-300 sm:text-3xl">
                        {getInitial(categoryName)}
                      </span>
                    )}
                  </div>

                  {/* Category Name */}
                  <h3 className="mt-3.5 max-w-[130px] text-[13px] font-medium leading-snug text-[#1a1a1a] transition-colors duration-200 group-hover:text-[#ff4b2b] sm:mt-4 sm:text-[14px]">
                    {categoryName}
                  </h3>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/immutability */
/* eslint-disable @next/next/no-img-element */

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  Cpu,
  CircuitBoard,
  MemoryStick,
  HardDrive,
  Monitor,
  Fan,
  Zap,
  Box,
  Keyboard,
  Mouse,
  Headphones,
  Speaker,
  BatteryCharging,
  ShieldCheck,
  ShoppingCart,
  FileText,
  Share2,
  X,
  Trash2,
  RefreshCw,
  Plus,
} from "lucide-react";

import {
  BUILDER_STORAGE_KEY,
  getProductName,
  getProductPrice,
  getProductImage,
  formatBDT,
  readBuildFromStorage,
  saveBuildToStorage,
  makeBuildId,
} from "../../../lib/pc-builder.js";

// ==========================================
// API CONFIGURATION
// ==========================================

const API_BASE = "https://apple-gadgets-ui-backend.vercel.app";

const CATEGORY_CACHE_TTL = 30 * 1000;

let categoryCache = {
  data: null,
  time: 0,
};

let categoryRequest = null;

// ==========================================
// FETCH CATEGORY TREE
// ==========================================

async function fetchCategoryTree() {
  if (
    categoryCache.data &&
    Date.now() - categoryCache.time < CATEGORY_CACHE_TTL
  ) {
    return categoryCache.data;
  }

  if (categoryRequest) {
    return categoryRequest;
  }

  categoryRequest = (async () => {
    const response = await fetch(`${API_BASE}/category/tree`, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      throw new Error(
        `Category API returned non-JSON response (${response.status}).`
      );
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result?.message || "Failed to load categories.");
    }

    const categories = Array.isArray(result?.categories)
      ? result.categories
      : Array.isArray(result?.data)
        ? result.data
        : [];

    categoryCache = {
      data: categories,
      time: Date.now(),
    };

    return categories;
  })();

  try {
    return await categoryRequest;
  } finally {
    categoryRequest = null;
  }
}

// ==========================================
// SLUG HELPER
// ==========================================

function makeSlug(item) {
  if (item?.slug) {
    return String(item.slug).toLowerCase().trim();
  }

  return String(item?.name || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// ==========================================
// CATEGORY ICON HELPER
// ==========================================

function getCategoryIcon(category) {
  const value = `${category?.name || ""} ${category?.slug || ""}`.toLowerCase();

  if (value.includes("processor") || value.includes("cpu")) return Cpu;
  if (value.includes("motherboard")) return CircuitBoard;
  if (value.includes("ram") || value.includes("memory")) return MemoryStick;
  if (
    value.includes("ssd") ||
    value.includes("storage") ||
    value.includes("hard")
  )
    return HardDrive;
  if (value.includes("monitor")) return Monitor;
  if (value.includes("cooler") || value.includes("fan")) return Fan;
  if (value.includes("power") || value.includes("psu")) return Zap;
  if (value.includes("casing") || value.includes("case")) return Box;
  if (value.includes("keyboard")) return Keyboard;
  if (value.includes("mouse")) return Mouse;
  if (value.includes("headphone")) return Headphones;
  if (value.includes("speaker")) return Speaker;
  if (value.includes("ups")) return BatteryCharging;
  if (value.includes("operating") || value.includes("antivirus"))
    return ShieldCheck;

  return Cpu;
}

// ==========================================
// FIND PC COMPONENTS CATEGORY
// ==========================================

function findPCComponentsCategory(categories) {
  return categories.find((item) => {
    const name = String(item?.name || "").toLowerCase().trim();
    const slug = makeSlug(item);

    return (
      name === "pc components" ||
      slug === "pc-components" ||
      slug === "pc_component" ||
      slug === "pccomponents"
    );
  });
}

// ==========================================
// PC COMPONENTS SORTING ORDER
// ==========================================

const PC_COMPONENT_ORDER = [
  { name: "processor", order: 1 },
  { name: "motherboard", order: 2 },
  { name: "ram", order: 3 },
  { name: "ssd", order: 4 },
  { name: "storage", order: 4 },
  { name: "graphics-card", order: 5 },
  { name: "gpu", order: 5 },
  { name: "cpu-cooler", order: 6 },
  { name: "cooler", order: 6 },
  { name: "power-supply", order: 7 },
  { name: "psu", order: 7 },
  { name: "casing", order: 8 },
  { name: "case", order: 8 },
  { name: "monitor", order: 9 },
  { name: "keyboard", order: 10 },
  { name: "mouse", order: 11 },
  { name: "headphone", order: 12 },
  { name: "speaker", order: 13 },
  { name: "case-fan", order: 14 },
  { name: "fan", order: 14 },
  { name: "ups", order: 15 },
  { name: "operating-system", order: 16 },
];

// ==========================================
// GET CATEGORY SORT ORDER
// ==========================================

function getCategorySortOrder(category) {
  const slug = makeSlug(category);
  const matched = PC_COMPONENT_ORDER.find((item) => item.name === slug);
  return matched ? matched.order : 999;
}

// ==========================================
// NORMALIZE & SORT PC COMPONENTS
// ==========================================

function normalizeDesktopSubcategories(pcComponentsCategory) {
  const subCategories = Array.isArray(pcComponentsCategory?.subCategories)
    ? pcComponentsCategory.subCategories
    : Array.isArray(pcComponentsCategory?.children)
      ? pcComponentsCategory.children
      : [];

  return subCategories
    .filter((item) => item && item.name)
    .map((item, index) => {
      const slug = makeSlug(item);

      return {
        ...item,
        key: slug,
        slug,
        name: item.name,
        icon: getCategoryIcon(item),
        required: Boolean(item.required),
        sortOrder: getCategorySortOrder(item),
        originalIndex: index,
      };
    })
    .sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.originalIndex - b.originalIndex;
    })
    .map(({ sortOrder, originalIndex, ...category }) => category)
    .filter((item) => item.slug);
}

// ==========================================
// MAIN PC BUILDER COMPONENT
// ==========================================

export default function PCBuilder() {
  const [build, setBuild] = useState({});
  const [categories, setCategories] = useState([]);
  const [hideEmpty, setHideEmpty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [ckId, setCkId] = useState("");
  const [notice, setNotice] = useState("");
  const [categoryError, setCategoryError] = useState("");

  // ========================================
  // INITIALIZE BUILDER
  // ========================================

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("ck_id") || "";

    setCkId(id);

    const savedBuild = readBuildFromStorage(id);

    setBuild(savedBuild && typeof savedBuild === "object" ? savedBuild : {});
    setLoading(false);
  }, []);

  // ========================================
  // LOAD PC COMPONENTS SUBCATEGORIES
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const loadPCComponentCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const mainCategories = await fetchCategoryTree();
        const pcComponentsCategory = findPCComponentsCategory(mainCategories);

        if (!pcComponentsCategory) {
          throw new Error(
            "PC Components main category was not found in your database."
          );
        }

        const pcSubcategories =
          normalizeDesktopSubcategories(pcComponentsCategory);

        if (!pcSubcategories.length) {
          throw new Error("No subcategories found under PC Components.");
        }

        if (!cancelled) {
          setCategories(pcSubcategories);
        }
      } catch (error) {
        console.error("PC Components category loading error:", error);

        if (!cancelled) {
          setCategories([]);
          setCategoryError(error?.message || "Failed to load PC components.");
        }
      } finally {
        if (!cancelled) {
          setCategoriesLoading(false);
        }
      }
    };

    loadPCComponentCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // ========================================
  // SAVE BUILD AUTOMATICALLY
  // ========================================

  useEffect(() => {
    if (loading) return;
    saveBuildToStorage(build, ckId);
  }, [build, ckId, loading]);

  // ========================================
  // TOTAL PRICE
  // ========================================

  const total = useMemo(() => {
    return Object.values(build).reduce((sum, product) => {
      return sum + getProductPrice(product);
    }, 0);
  }, [build]);

  // ========================================
  // SELECTED ITEM COUNT
  // ========================================

  const selectedCount = useMemo(() => {
    return Object.values(build).filter(Boolean).length;
  }, [build]);

  // ========================================
  // CHOOSE PRODUCT
  // ========================================

  const chooseProduct = (category) => {
    if (!category?.slug) {
      setNotice("Category slug is missing.");
      return;
    }

    const params = new URLSearchParams();
    params.set("type", "pc");

    if (ckId) {
      params.set("ck_id", ckId);
    }

    const destination = `/tools/${encodeURIComponent(category.slug)}?${params.toString()}`;
    window.location.href = destination;
  };

  // ========================================
  // REMOVE PRODUCT
  // ========================================

  const removeProduct = (key) => {
    setBuild((current) => {
      const updated = { ...current };
      delete updated[key];
      return updated;
    });

    setNotice("Component removed successfully.");
  };

  // ========================================
  // CLEAR ALL COMPONENTS
  // ========================================

  const clearBuild = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear your PC build?"
    );

    if (!confirmed) return;

    setBuild({});
    setCkId("");
    localStorage.removeItem(BUILDER_STORAGE_KEY);

    const url = new URL(window.location.href);

    if (url.searchParams.has("ck_id")) {
      url.searchParams.delete("ck_id");
      window.history.replaceState({}, "", url.pathname);
    }

    setNotice("PC Build cleared successfully.");
  };

  // ========================================
  // SAVE BUILD
  // ========================================

  const saveBuild = () => {
    const id = ckId || makeBuildId();
    saveBuildToStorage(build, id);
    setCkId(id);

    const url = `${window.location.origin}/tools/pc-builder?ck_id=${encodeURIComponent(id)}`;
    window.history.replaceState({}, "", url);

    setNotice(`Build saved successfully. ID: ${id}`);
  };

  // ========================================
  // SHARE BUILD
  // ========================================

  const shareBuild = async () => {
    const id = ckId || makeBuildId();
    saveBuildToStorage(build, id);
    setCkId(id);

    const url = `${window.location.origin}/tools/pc-builder?ck_id=${encodeURIComponent(id)}`;
    window.history.replaceState({}, "", url);

    try {
      if (navigator.share) {
        await navigator.share({
          title: "My PC Build",
          text: "Check out my PC configuration.",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setNotice("PC Build link copied successfully.");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share error:", error);
        setNotice("Unable to share the PC Build.");
      }
    }
  };

  // ========================================
  // PDF DOWNLOAD / PRINT
  // ========================================

  const downloadPDF = () => {
    window.print();
  };

  // ========================================
  // ADD TO CART
  // ========================================

  const addToCart = () => {
    if (!selectedCount) {
      setNotice("Please select at least one component.");
      return;
    }

    const items = Object.entries(build)
      .filter(([, product]) => Boolean(product))
      .map(([key, product]) => ({
        category: key,
        product,
        productId: product?._id || product?.id,
        quantity: 1,
      }));

    window.dispatchEvent(
      new CustomEvent("pc-builder:add-to-cart", {
        detail: {
          items,
          total,
        },
      })
    );

    setNotice(
      "PC Build prepared. Connect your cart listener to add the products."
    );
  };

  // ========================================
  // COMPONENT ROW
  // ========================================

  const renderComponent = (category) => {
    const product = build[category.key];
    const Icon = category.icon;

    return (
      <article
        key={category.key}
        className={`
          flex items-center gap-4 px-5 py-4 rounded-2xl border bg-white transition-all
          ${
            !product
              ? "border-dashed border-gray-200"
              : "border-gray-100 shadow-sm hover:shadow-md"
          }
        `}
      >
        {/* IMAGE / ICON */}
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gray-50 overflow-hidden">
          {product && getProductImage(product) ? (
            <img
              src={getProductImage(product)}
              alt={getProductName(product)}
              className="h-full w-full object-contain p-1.5"
            />
          ) : (
            <Icon size={26} strokeWidth={1.5} className="text-gray-400" />
          )}
        </div>

        {/* INFO */}
        <div className="flex-1 min-w-0">
          <div className="font-medium text-gray-900">{category.name}</div>
          {product ? (
            <div className="mt-0.5 truncate text-sm text-gray-500">
              {getProductName(product)}
            </div>
          ) : null}
        </div>

        {/* PRICE */}
        {product && (
          <div className="shrink-0 text-right">
            <div className="font-semibold text-gray-900">
              {formatBDT(getProductPrice(product))}
            </div>
          </div>
        )}

        {/* ACTIONS */}
        {product ? (
          <div className="flex shrink-0 items-center gap-2 ml-2">
            <button
              type="button"
              title="Remove"
              aria-label={`Remove ${category.name}`}
              onClick={() => removeProduct(category.key)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
            >
              <X size={18} />
            </button>

            <button
              type="button"
              title="Replace"
              aria-label={`Replace ${category.name}`}
              onClick={() => chooseProduct(category)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => chooseProduct(category)}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus size={16} />
            Choose
          </button>
        )}
      </article>
    );
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
        Loading PC Builder...
      </div>
    );
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* BREADCRUMB */}
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/" className="hover:text-blue-600 transition-colors">
          Home
        </Link>
        <span>›</span>
        <span className="text-gray-800 font-medium">PC Builder</span>
      </div>

      {/* TOP HEADER */}
      <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-sm">
            AG
          </span>
          <span className="text-xl font-semibold tracking-tight text-gray-900">
            computers
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={addToCart}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ShoppingCart size={18} />
            <span>Add to cart</span>
          </button>

          <button
            type="button"
            onClick={downloadPDF}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <FileText size={18} />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={shareBuild}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Share2 size={18} />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={clearBuild}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
          >
            <Trash2 size={18} />
            <span>Clear</span>
          </button>
        </div>
      </section>

      {/* TOTAL SUMMARY CARD */}
      <section className="mb-8 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">PC Builder</h1>

          <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={hideEmpty}
              onChange={(event) => setHideEmpty(event.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            Hide un-configured components
          </label>
        </div>

        <div className="text-right">
          <strong className="block text-3xl font-bold text-blue-600">
            {formatBDT(total)}
          </strong>
          <span className="mt-1 block text-sm text-gray-500">
            ({selectedCount} Items)
          </span>
        </div>
      </section>

      {/* NOTIFICATION */}
      {notice && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-3.5 text-sm text-blue-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Close notification"
            className="rounded-lg p-1 hover:bg-blue-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* PC COMPONENTS */}
      <section className="mb-10">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">
          PC Components
        </h2>

        {categoriesLoading ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-gray-200 text-gray-500">
            Loading PC components...
          </div>
        ) : categoryError ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700">
            <span>{categoryError}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              aria-label="Reload categories"
              className="rounded-lg p-1.5 hover:bg-red-100 transition-colors"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-gray-200 text-gray-500">
            No PC component subcategories found.
          </div>
        ) : (
          <div className="space-y-3">
            {categories
              .filter((category) => !hideEmpty || Boolean(build[category.key]))
              .map((category) => renderComponent(category))}
          </div>
        )}
      </section>

      {/* BUILD SUMMARY */}
      <section className="mb-8 grid grid-cols-1 gap-6 rounded-2xl border border-gray-100 bg-gray-50/80 p-6 sm:grid-cols-2">
        <div>
          <span className="block text-sm text-gray-500">
            Total Selected Components
          </span>
          <strong className="mt-1.5 block text-xl font-semibold text-gray-900">
            {selectedCount} Items
          </strong>
        </div>

        <div className="sm:text-right">
          <span className="block text-sm text-gray-500">
            Total PC Build Price
          </span>
          <strong className="mt-1.5 block text-xl font-semibold text-blue-600">
            {formatBDT(total)}
          </strong>
        </div>
      </section>

      {/* BOTTOM ACTIONS */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={saveBuild}
          className="rounded-xl border border-gray-300 bg-white px-7 py-3.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Save Build
        </button>

        <button
          type="button"
          onClick={addToCart}
          className="flex items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm"
        >
          <ShoppingCart size={18} />
          Add Build to Cart · {formatBDT(total)}
        </button>
      </div>
    </main>
  );
}
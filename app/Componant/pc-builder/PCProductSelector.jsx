/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/immutability */
/* eslint-disable @next/next/no-location-assign-relative-destination */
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
  Search,
  Plus,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Filter,
  X,
} from "lucide-react";

import {
  PRODUCT_API,
  BUILDER_STORAGE_KEY,
  BUILDER_SAVED_PREFIX,
  getProductId,
  getProductName,
  getProductPrice,
  getProductImage,
  getSpecifications,
  normalizeProducts,
  formatBDT,
} from "../../../lib/pc-builder";

// ==========================================
// STATIC PC CATEGORIES
// ==========================================

const PC_CATEGORIES = [
  { key: "processor", name: "Processor", slug: "processor", icon: Cpu },
  { key: "motherboard", name: "Motherboard", slug: "motherboard", icon: CircuitBoard },
  { key: "ram", name: "RAM", slug: "ram", icon: MemoryStick },
  { key: "ssd", name: "Storage (SSD / HDD)", slug: "ssd", icon: HardDrive },
  { key: "graphics-card", name: "Graphics Card", slug: "graphics-card", icon: Monitor },
  { key: "cpu-cooler", name: "CPU Cooler", slug: "cpu-cooler", icon: Fan },
  { key: "power-supply", name: "Power Supply", slug: "power-supply", icon: Zap },
  { key: "casing", name: "Casing", slug: "casing", icon: Box },
  { key: "monitor", name: "Monitor", slug: "monitor", icon: Monitor },
  { key: "keyboard", name: "Keyboard", slug: "keyboard", icon: Keyboard },
  { key: "mouse", name: "Mouse", slug: "mouse", icon: Mouse },
  { key: "headphone", name: "Headphone", slug: "headphone", icon: Headphones },
  { key: "speaker", name: "Speaker", slug: "speaker", icon: Speaker },
  { key: "case-fan", name: "Casing Cooler / Case Fan", slug: "case-fan", icon: Fan },
  { key: "ups", name: "UPS", slug: "ups", icon: BatteryCharging },
  { key: "operating-system", name: "Operating System & Antivirus", slug: "operating-system", icon: ShieldCheck },
];

// ==========================================
// HELPERS
// ==========================================

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[_\s]+/g, "-");
}

const TAXONOMY_FIELDS = [
  "category",
  "subCategory",
  "childCategory",
  "subChildCategory",
];

function getTaxonomy(product) {
  return TAXONOMY_FIELDS.map((field) => product?.[field]).filter(Boolean);
}

function getTaxonomyName(item) {
  if (typeof item === "string") return item;
  return item?.name || item?.slug || item?.categoryName || item?.title || "";
}

const CATEGORY_ALIASES = {
  processor: ["processors", "cpu", "processor-cpu"],
  motherboard: ["motherboards"],
  ram: ["memory", "desktop-ram"],
  ssd: ["storage", "hard-disk", "hard-drive", "hdd"],
  "graphics-card": ["graphics-cards", "gpu", "vga"],
  "cpu-cooler": ["processor-cooler", "cooler"],
  "power-supply": ["psu", "power-supply-unit"],
  casing: ["computer-case", "pc-case", "case"],
  monitor: ["monitors"],
  keyboard: ["keyboards"],
  mouse: ["mice"],
  headphone: ["headphones", "headset"],
  speaker: ["speakers", "home-theater"],
  "case-fan": ["casing-cooler", "cabinet-fan", "fan"],
  ups: ["uninterruptible-power-supply"],
  "operating-system": ["software", "antivirus"],
};

function productMatchesCategory(product, category) {
  const taxonomy = getTaxonomy(product);
  const accepted = [
    category.slug,
    category.key,
    ...(CATEGORY_ALIASES[category.slug] || []),
  ].map(normalizeText);

  return taxonomy.some((item) => {
    const name = normalizeText(getTaxonomyName(item));
    return accepted.includes(name);
  });
}

function readCurrentBuild(ckId) {
  try {
    if (ckId) {
      const saved = localStorage.getItem(BUILDER_SAVED_PREFIX + ckId);
      if (saved) return JSON.parse(saved);
    }
    return JSON.parse(localStorage.getItem(BUILDER_STORAGE_KEY) || "{}");
  } catch (error) {
    console.error("Build reading error:", error);
    return {};
  }
}

function saveSelectedProduct(category, product, ckId) {
  const current = readCurrentBuild(ckId);
  const updated = {
    ...current,
    [category.key]: product,
  };

  localStorage.setItem(BUILDER_STORAGE_KEY, JSON.stringify(updated));

  if (ckId) {
    localStorage.setItem(BUILDER_SAVED_PREFIX + ckId, JSON.stringify(updated));
  }

  return updated;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function PCProductSelector({ categorySlug }) {
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("0");
  const [maxPrice, setMaxPrice] = useState("");
  const [excludeStock, setExcludeStock] = useState(true);
  const [sort, setSort] = useState("default");
  const [selectedFilters, setSelectedFilters] = useState({});
  const [openFilters, setOpenFilters] = useState({
    Price: true,
    Brand: true,
    Stock: true,
  });
  const [selectingId, setSelectingId] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Find category
  useEffect(() => {
    const found = PC_CATEGORIES.find(
      (item) => normalizeText(item.slug) === normalizeText(categorySlug)
    );
    setCategory(found || null);

    if (!found) {
      setError("Invalid PC Builder category.");
      setLoading(false);
    } else {
      setError("");
      setLoading(true);
    }
  }, [categorySlug]);

  // Load products
  useEffect(() => {
    if (!category) return;

    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");
      setProducts([]);

      try {
        let page = 1;
        let totalPages = 1;
        const allProducts = [];

        do {
          const url = new URL(PRODUCT_API);
          url.searchParams.set("page", String(page));
          url.searchParams.set("limit", "100");

          const response = await fetch(url.toString(), {
            cache: "no-store",
            headers: { Accept: "application/json" },
          });

          if (!response.ok) {
            throw new Error(`Product API failed: ${response.status}`);
          }

          const payload = await response.json();
          const pageProducts = normalizeProducts(payload);
          allProducts.push(...pageProducts);

          totalPages = Number(
            payload?.totalPages || payload?.pagination?.totalPages || 1
          );
          page++;
        } while (page <= totalPages && page <= 100);

        const matchedProducts = allProducts.filter((product) =>
          productMatchesCategory(product, category)
        );

        if (active) setProducts(matchedProducts);
      } catch (err) {
        console.error("PC Product Selector:", err);
        if (active) {
          setError(err?.message || "Products could not be loaded.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, [category]);

  // Filter options
  const filterOptions = useMemo(() => {
    const brands = [
      ...new Set(
        products
          .map((product) => product.brand)
          .filter(Boolean)
          .map(String)
      ),
    ].sort();

    const specificationMap = {};

    products.forEach((product) => {
      getSpecifications(product).forEach(({ key, value }) => {
        if (!key || value === undefined || value === null) return;
        if (!specificationMap[key]) specificationMap[key] = new Set();
        specificationMap[key].add(String(value));
      });
    });

    const specifications = Object.fromEntries(
      Object.entries(specificationMap).map(([key, values]) => [
        key,
        [...values].sort(),
      ])
    );

    return { brands, specifications };
  }, [products]);

  // Filtered + Sorted products
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const name = [getProductName(product), product.brand, product.sku]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (search && !name.includes(search.toLowerCase())) return false;

      const price = getProductPrice(product);
      if (price < Number(minPrice || 0)) return false;
      if (maxPrice && price > Number(maxPrice)) return false;

      if (excludeStock && Number(product.stock ?? 0) <= 0) return false;

      const selectedBrands = selectedFilters.Brand || [];
      if (
        selectedBrands.length &&
        !selectedBrands.includes(String(product.brand || ""))
      ) {
        return false;
      }

      const selectedSpecFilters = Object.entries(selectedFilters).filter(
        ([key, values]) => key !== "Brand" && values?.length
      );

      const specs = getSpecifications(product);

      for (const [key, values] of selectedSpecFilters) {
        const actualValue =
          specs.find(
            (spec) => spec.key.toLowerCase() === key.toLowerCase()
          )?.value || "";

        if (
          !values.some(
            (value) => normalizeText(value) === normalizeText(actualValue)
          )
        ) {
          return false;
        }
      }

      return true;
    });

    if (sort === "low") {
      result.sort((a, b) => getProductPrice(a) - getProductPrice(b));
    }
    if (sort === "high") {
      result.sort((a, b) => getProductPrice(b) - getProductPrice(a));
    }
    if (sort === "name") {
      result.sort((a, b) =>
        getProductName(a).localeCompare(getProductName(b))
      );
    }

    return result;
  }, [products, search, minPrice, maxPrice, excludeStock, selectedFilters, sort]);

  // Select product
  const chooseProduct = (product) => {
    if (!category) return;

    const productId = getProductId(product);
    if (!productId) {
      setError("Product ID is missing. Cannot select this product.");
      return;
    }

    try {
      setSelectingId(String(productId));
      const params = new URLSearchParams(window.location.search);
      const ckId = params.get("ck_id") || "";

      saveSelectedProduct(category, product, ckId);

      const destination =
        "/tools/pc-builder" +
        (ckId ? `?ck_id=${encodeURIComponent(ckId)}` : "");

      window.location.assign(destination);
    } catch (err) {
      console.error("Product selection:", err);
      setSelectingId("");
      setError("Product selection could not be saved. Please try again.");
    }
  };

  const toggleFilter = (key, value) => {
    setSelectedFilters((current) => {
      const values = current[key] || [];
      const updated = values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
      return { ...current, [key]: updated };
    });
  };

  const toggleSection = (key) => {
    setOpenFilters((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const filterGroups = [
    { title: "Brand", values: filterOptions.brands },
    ...Object.entries(filterOptions.specifications)
      .filter(([title]) => title.trim().toLowerCase() !== "brand")
      .map(([title, values]) => ({ title, values })),
  ];

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-gray-500">
        Loading products...
      </div>
    );
  }

  // Error
  if (error || !category) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 py-16 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-red-50 p-8 text-red-700">
          {error || "Invalid PC Builder category."}
        </div>
        <Link
          href="/tools/pc-builder"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
        >
          <ArrowLeft size={17} />
          Back to PC Builder
        </Link>
      </main>
    );
  }

  const CategoryIcon = category.icon;

  return (
    <main className="mx-auto max-w-[1440px] px-3 py-6 sm:px-5 sm:py-8 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-gray-500">
        <Link href="/" className="hover:text-blue-600 transition-colors">
          Home
        </Link>
        <span>›</span>
        <Link
          href="/tools/pc-builder"
          className="hover:text-blue-600 transition-colors"
        >
          PC Builder
        </Link>
        <span>›</span>
        <span className="font-medium text-gray-800">{category.name}</span>
      </div>

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 sm:h-14 sm:w-14 sm:rounded-2xl">
            <CategoryIcon size={24} strokeWidth={1.6} className="sm:size-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
              {category.name}
            </h1>
            <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
              Select your preferred component
            </p>
          </div>
        </div>

        <Link
          href="/tools/pc-builder"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors sm:w-auto"
        >
          <ArrowLeft size={17} />
          Back to Builder
        </Link>
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:gap-6">
        {/* ===================== FILTER SIDEBAR ===================== */}
       {/* ===================== FILTER SIDEBAR ===================== */}
<aside className="w-full shrink-0 lg:w-72 xl:w-80">
  {/* Mobile Filter Button */}
  <button
    type="button"
    onClick={() => setMobileFiltersOpen(true)}
    className="mb-4 flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-medium shadow-sm lg:hidden"
  >
    <span className="flex items-center gap-2">
      <Filter size={18} />
      Filters & Sort
    </span>
    <ChevronDown size={18} />
  </button>

  {/* Mobile Filter Drawer Overlay */}
  {mobileFiltersOpen && (
    <div
      className="fixed inset-0 z-[100] bg-black/50 lg:hidden"
      onClick={() => setMobileFiltersOpen(false)}
    />
  )}

  {/* Filter Panel */}
  <div
    className={`
    fixed inset-y-0 left-0 z-[10010] w-[85%] max-w-sm transform overflow-y-auto bg-white shadow-2xl transition-transform duration-300 ease-in-out
    lg:static lg:z-auto lg:w-full lg:max-w-none lg:transform-none lg:overflow-visible lg:shadow-none lg:bg-transparent
    ${mobileFiltersOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
  `}
  >
    {/* Mobile Header */}
    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 lg:hidden">
      <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
      <button
        type="button"
        onClick={() => setMobileFiltersOpen(false)}
        className="rounded-lg p-1.5 hover:bg-gray-100 transition-colors"
      >
        <X size={20} />
      </button>
    </div>

    <div className="p-5 lg:p-0">
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:sticky lg:top-6">
        <h2 className="mb-4 hidden text-base font-semibold text-gray-900 lg:block">
          Filters
        </h2>

        {/* Price Range */}
        <FilterSection
          title="Price Range"
          open={openFilters.Price !== false}
          onToggle={() => toggleSection("Price")}
        >
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            <span className="text-gray-400">–</span>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </FilterSection>

        {/* Availability */}
        <FilterSection
          title="Availability"
          open={openFilters.Stock !== false}
          onToggle={() => toggleSection("Stock")}
        >
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={excludeStock}
              onChange={(e) => setExcludeStock(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            Exclude Out of Stock
          </label>
        </FilterSection>

        {/* Dynamic Filters */}
        {filterGroups.map((group) => (
          <FilterSection
            key={group.title}
            title={group.title}
            open={openFilters[group.title] !== false}
            onToggle={() => toggleSection(group.title)}
          >
            <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1">
              {group.values.map((value) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={(selectedFilters[group.title] || []).includes(value)}
                    onChange={() => toggleFilter(group.title, value)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="truncate">{value}</span>
                </label>
              ))}
            </div>
          </FilterSection>
        ))}

        {/* Mobile Apply Button */}
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(false)}
          className="mt-6 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-medium text-white lg:hidden"
        >
          Apply Filters
        </button>
      </div>
    </div>
  </div>
</aside>

        {/* ===================== PRODUCT AREA ===================== */}
        <section className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:mb-6 sm:p-5">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-900 sm:text-lg">
                    {category.name}
                  </h2>
                  <p className="text-xs text-gray-500 sm:text-sm">
                    Showing {filteredProducts.length} items
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {/* Search */}
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    placeholder={`Search ${category.name}`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Sort */}
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:w-48"
                >
                  <option value="default">Sort By</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-4 text-center sm:min-h-[320px]">
              <Search size={40} className="mb-3 text-gray-300 sm:mb-4 sm:size-11" />
              <h3 className="text-base font-medium text-gray-700 sm:text-lg">
                No products found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your filters or search term.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {filteredProducts.map((product) => {
                const image = getProductImage(product);
                const price = getProductPrice(product);
                const oldPrice = Number(product.price || 0);
                const productId = getProductId(product);
                const inStock = Number(product.stock ?? 0) > 0;
                const isSelecting = selectingId === String(productId);

                return (
                  <article
                    key={productId}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:shadow-md"
                  >
                    {/* Image */}
                    <div className="relative flex h-40 items-center justify-center bg-gray-50 p-5 sm:h-48 sm:p-6">
                      {image ? (
                        <img
                          src={image}
                          alt={getProductName(product)}
                          loading="lazy"
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="text-sm text-gray-400">No Image</div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      {product.brand && (
                        <span className="mb-1 text-xs font-medium uppercase tracking-wide text-blue-600">
                          {product.brand}
                        </span>
                      )}

                      <h3 className="line-clamp-2 text-sm font-medium leading-snug text-gray-900">
                        {getProductName(product)}
                      </h3>

                      <div className="mt-2.5 sm:mt-3">
                        <div className="text-base font-bold text-gray-900 sm:text-lg">
                          {formatBDT(price)}
                        </div>

                        {oldPrice > price && (
                          <div className="mt-1 flex items-center gap-2 text-xs sm:text-sm">
                            <del className="text-gray-400">
                              {formatBDT(oldPrice)}
                            </del>
                            <span className="font-medium text-green-600">
                              {formatBDT(oldPrice - price)} OFF
                            </span>
                          </div>
                        )}
                      </div>

                      <div
                        className={`mt-2 text-xs font-medium ${
                          inStock ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {inStock ? "In Stock" : "Out of Stock"}
                      </div>

                      <button
                        type="button"
                        disabled={!inStock || isSelecting}
                        onClick={() => chooseProduct(product)}
                        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium transition-colors ${
                          !inStock || isSelecting
                            ? "cursor-not-allowed bg-gray-100 text-gray-400"
                            : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
                        }`}
                      >
                        <Plus size={17} />
                        {isSelecting ? "Adding..." : "Add to PC Builder"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

// ==========================================
// FILTER SECTION COMPONENT
// ==========================================

function FilterSection({ title, open, onToggle, children }) {
  return (
    <div className="border-t border-gray-100 pt-4 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between py-1 text-sm font-medium text-gray-900"
      >
        {title}
        {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
      </button>

      {open && <div className="mt-3 space-y-2.5">{children}</div>}
    </div>
  );
}
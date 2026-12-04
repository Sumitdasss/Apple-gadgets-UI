
export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://apple-gadgets-ui-backend.vercel.app"
).replace(/\/+$/, "");

export const PRODUCT_API = `${API_BASE}/products/getALLproducts`;
export const CATEGORY_API = `${API_BASE}/category/tree`;

export const BUILDER_STORAGE_KEY = "apple-gadgets-pc-builder-v1";
export const BUILDER_SAVED_PREFIX = "apple-gadgets-pc-build:";

// PC Builder-এর প্রয়োজনীয় ক্যাটাগরির নাম।
// এগুলো Category ID নয়; আসল ID Category API থেকে নেওয়া হবে।

export const PC_CATEGORY_DEFINITIONS = [
  {
    key: "processor",
    name: "Processor (CPU)",
    aliases: ["processor", "cpu"],
    required: true,
  },
  {
    key: "motherboard",
    name: "Motherboard",
    aliases: ["motherboard", "mainboard"],
    required: true,
  },
  {
    key: "ram",
    name: "RAM",
    aliases: ["ram", "memory"],
    required: true,
  },
  {
    key: "storage",
    name: "Storage (SSD / HDD)",
    aliases: ["storage", "ssd", "hdd"],
    required: true,
  },
  {
    key: "gpu",
    name: "Graphics Card",
    aliases: ["graphics card", "gpu", "vga"],
    required: false,
  },
  {
    key: "cpu-cooler",
    name: "CPU Cooler",
    aliases: ["cpu cooler", "processor cooler"],
    required: false,
  },
  {
    key: "psu",
    name: "Power Supply",
    aliases: ["power supply", "psu"],
    required: true,
  },
  {
    key: "casing",
    name: "Casing",
    aliases: ["casing", "pc case"],
    required: false,
  },
  {
    key: "monitor",
    name: "Monitor",
    aliases: ["monitor", "display"],
    required: false,
  },
  {
    key: "keyboard",
    name: "Keyboard",
    aliases: ["keyboard"],
    required: false,
  },
  {
    key: "mouse",
    name: "Mouse",
    aliases: ["mouse"],
    required: false,
  },
  {
    key: "headphone",
    name: "Headphone",
    aliases: ["headphone", "headset"],
    required: false,
  },
  {
    key: "speaker",
    name: "Speaker & Home Theater",
    aliases: ["speaker", "home theater"],
    required: false,
  },
  {
    key: "case-fan",
    name: "Casing Cooler / Case Fan",
    aliases: ["case fan", "casing cooler"],
    required: false,
  },
  {
    key: "ups",
    name: "UPS",
    aliases: ["ups"],
    required: false,
  },
  {
    key: "os",
    name: "Operating System & Antivirus",
    aliases: ["operating system", "antivirus"],
    required: false,
  },
];

// -------------------------------
// Product Helpers
// -------------------------------

export function getProductId(product) {
  return String(
    product?._id ||
    product?.id ||
    product?.productId ||
    ""
  );
}

export function getProductName(product) {
  return (
    product?.name ||
    product?.title ||
    product?.productName ||
    "Unnamed Product"
  );
}

export function getProductPrice(product) {
  const discountPrice = Number(product?.discountPrice || 0);

  if (discountPrice > 0) {
    return discountPrice;
  }

  return Number(product?.price || 0);
}

export function getProductImage(product) {
  const image =
    product?.images?.[0] ||
    product?.image ||
    product?.thumbnail;

  if (typeof image === "string") {
    return image;
  }

  return image?.url || image?.secure_url || "";
}

export function formatBDT(price) {
  return `৳ ${Number(price || 0).toLocaleString("en-BD")}`;
}

// -------------------------------
// API Response Helpers
// -------------------------------

export function normalizeProducts(response) {
  if (Array.isArray(response)) {
    return response;
  }

  return (
    response?.products ||
    response?.data?.products ||
    response?.data ||
    []
  );
}

export function getSpecifications(product) {
  const specs = product?.specifications;

  if (!Array.isArray(specs)) {
    return [];
  }

  return specs
    .filter((item) => item?.key && item?.value !== undefined)
    .map((item) => ({
      key: String(item.key),
      value: String(item.value),
    }));
}

export function getSpecificationValue(product, key) {
  const spec = getSpecifications(product).find(
    (item) =>
      item.key.toLowerCase() === key.toLowerCase()
  );

  return spec?.value || "";
}

// -------------------------------
// Category Tree Helpers
// -------------------------------

export function normalizeCategoryTree(response) {
  const data =
    response?.data ||
    response?.categories ||
    response;

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.categories)) {
    return data.categories;
  }

  if (Array.isArray(data?.mainCategories)) {
    return data.mainCategories;
  }

  return [];
}

export function flattenCategories(categories, result = []) {
  if (!Array.isArray(categories)) return result;

  for (const category of categories) {
    if (!category) continue;

    result.push(category);

    const children =
      category.children ||
      category.subCategories ||
      category.subcategories ||
      category.childCategories ||
      category.subChildCategories ||
      [];

    flattenCategories(children, result);
  }

  return result;
}

export function getCategoryId(category) {
  return String(
    category?._id ||
    category?.id ||
    category?.categoryId ||
    ""
  );
}

export function getCategoryName(category) {
  return String(
    category?.name ||
    category?.title ||
    category?.categoryName ||
    ""
  );
}

export function findRealCategory(definition, categories) {
  const allCategories = flattenCategories(categories);

  return allCategories.find((category) => {
    const name = getCategoryName(category).toLowerCase().trim();

    return definition.aliases.some(
      (alias) => name === alias.toLowerCase()
    );
  }) || null;
}

// -------------------------------
// Product Category Helpers
// -------------------------------

export function getProductCategoryNames(product) {
  const fields = [
    product?.category,
    product?.subCategory,
    product?.childCategory,
    product?.subChildCategory,
  ];

  return fields
    .filter(Boolean)
    .map((item) => {
      if (typeof item === "string") return item;

      return (
        item?.name ||
        item?.title ||
        item?.slug ||
        ""
      );
    })
    .filter(Boolean);
}

export function matchesCategory(product, category) {
  const productCategories = getProductCategoryNames(product)
    .join(" ")
    .toLowerCase();

  const name = getProductName(product).toLowerCase();

  return category.aliases.some((alias) => {
    const value = alias.toLowerCase();

    return (
      productCategories.includes(value) ||
      name.includes(value)
    );
  });
}

// -------------------------------
// Build Storage
// -------------------------------

export function makeBuildId() {
  const date = new Date();

  const formattedDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  const random = Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase();

  return `pc-${random}-${formattedDate}`;
}

export function readBuildFromStorage() {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const params = new URLSearchParams(
      window.location.search
    );

    const ckId = params.get("ck_id");

    if (ckId) {
      const saved = localStorage.getItem(
        BUILDER_SAVED_PREFIX + ckId
      );

      if (saved) return JSON.parse(saved);
    }

    const current = localStorage.getItem(
      BUILDER_STORAGE_KEY
    );

    return current ? JSON.parse(current) : {};
  } catch (error) {
    console.error("Read PC build error:", error);
    return {};
  }
}

export function saveBuildToStorage(build, ckId) {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    BUILDER_STORAGE_KEY,
    JSON.stringify(build)
  );

  if (ckId) {
    localStorage.setItem(
      BUILDER_SAVED_PREFIX + ckId,
      JSON.stringify(build)
    );
  }
}

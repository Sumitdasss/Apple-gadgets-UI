
"use client";

import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Apple,
  Play,
  ExternalLink,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa";

const aboutLinks = [
  "About Us",
  "Corporate",
  "Order Tracking",
  "Blog",
  "Press Coverage",
  "Careers",
  "Complaint / Advice",
  "Contact Us",
  "FAQs",
];

const policyLinks = [
  "Privacy Policy",
  "EMI and Payment Policy",
  "Warranty Policy",
  "Exchange Policy",
  "Delivery Policy",
  "Pre-Order Policy",
  "Refund Policy",
  "Return Policy",
];

const locations = [
  {
    title:
      "Apple Gadgets - Basement 2, Shop 26, Bashundhara City Shopping Complex",
    address: "Basement 2, Shop 26",
  },
  {
    title:
      "Apple Gadgets - Level- 5, Block- A, Shop- 4-5. Bashundhara City Shopping Complex",
    address: "Level- 5, Block- A, Shop- 4-5",
  },
  {
    title:
      "Apple Gadgets - Level 4, Zone A (West Court), Shop 28D, Jamuna Future Park",
    address: "Level 4, Zone A (West Court), Shop 28D",
  },
];

const footerCategories = [
  {
    title: "MOBILE PHONES",
    links: [
      "iPhone",
      "Samsung",
      "Google",
      "Motorola",
      "Xiaomi",
      "iQOO",
      "Vivo",
      "Honor",
      "Nothing",
      "Huawei",
    ],
  },
  {
    title: "ACCESSORIES",
    links: [
      "Earbuds",
      "Earphone",
      "Neckband",
      "Headphone",
      "Speakers",
      "Power Bank",
      "Smart Watch",
      "Mobile Charger",
      "Wireless Charger",
      "Projector",
    ],
  },
  {
    title: "TRENDING",
    links: [
      "IP Camera",
      "Graphics Card",
      "Motherboard",
      "Monitor",
      "Processor",
      "Keyboard",
      "Mouse",
      "Power Supply",
      "RAM",
      "NAS",
    ],
  },
  {
    title: "BEST-SELLING",
    links: [
      "MacBook",
      "iMac",
      "iPad",
      "AirPods",
      "Lightning Cable",
      "Phone Cooler",
      "Adapter",
      "Trimmer",
      "Charger Fan",
      "Geyser",
    ],
  },
  {
    title: "HOME-APPLIANCES",
    links: [
      "TV",
      "Induction Cooker",
      "Air Fryer",
      "Kitchen Appliances",
      "Microwave Oven",
      "Air Conditioner",
      "Refrigerator & Freezer",
      "Washing Machine",
      "Solar Panel",
      "Water Purifier",
    ],
  },
  {
    title: "TOP-BRANDS",
    links: [
      "Apple",
      "Samsung",
      "Honor",
      "Oraimo",
      "JBL",
      "QCY",
      "Amazfit",
      "Anker",
      "boAt",
      "Sony",
    ],
  },
];

// Change these routes according to your project
const getCategoryUrl = (name) =>
  `/shop?search=${encodeURIComponent(name)}`;

const getPageUrl = (name) =>
  `/${name.toLowerCase().replaceAll(" ", "-").replaceAll("/", "-")}`;

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-black text-white">

      {/* BACKGROUND WATERMARK */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-5 select-none overflow-hidden whitespace-nowrap text-[120px] font-black tracking-tighter text-white/[0.035] sm:text-[190px] lg:text-[260px]"
      >
        Apple Gadgets
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-9">

        {/* TOP FOOTER */}

        <div className="grid grid-cols-1 gap-10 py-10 md:grid-cols-2 lg:grid-cols-[1.05fr_1.05fr_0.65fr_0.65fr] lg:gap-8">

          {/* BRAND & CONTACT */}

          <div className="space-y-5">

            {/* LOGO */}

            <Link
              href="/"
              className="inline-flex flex-col"
            >
              <div className="flex items-center gap-1">
                <span className="text-[39px] font-bold leading-none tracking-tight text-white">
                  <span className="text-orange-400">g</span>
                  <span className="text-orange-400">a</span>
                  <span className="text-orange-400">d</span>
                  <span className="text-orange-400">g</span>
                  <span className="text-orange-400">e</span>
                  <span className="text-orange-400">t</span>
                  <span className="text-orange-400">s</span>
                </span>
                <span className="self-start text-[10px]">™</span>
              </div>

              <span className="ml-10 text-[11px] tracking-[3px] text-gray-300">
                Apple Gadgets
              </span>
            </Link>

            {/* PHONE */}

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Phone size={14} />
                Phone Number
              </div>

              <a
                href="tel:09678148148"
                className="ml-[18px] block text-xs text-gray-300 transition hover:text-orange-400"
              >
                09678148148
              </a>
            </div>

            {/* EMAIL */}

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Mail size={14} />
                Email Address
              </div>

              <a
                href="mailto:contact@applegadget sbd.com"
                className="ml-[18px] block break-all text-xs text-gray-300 transition hover:text-orange-400"
              >
                contact@applegadgetsbd.com
              </a>
            </div>

            {/* APP DOWNLOAD BUTTONS */}

            <div className="flex flex-wrap gap-2 pt-1">

              <a
                href="#"
                className="flex min-w-[107px] items-center gap-2 rounded-lg bg-[#292929] px-3 py-2 transition hover:bg-[#3a3a3a]"
              >
                <Apple size={21} />
                <span className="leading-tight">
                  <span className="block text-[8px]">
                    Download on the
                  </span>
                  <span className="text-xs font-semibold">
                    App Store
                  </span>
                </span>
              </a>

              <a
                href="#"
                className="flex min-w-[107px] items-center gap-2 rounded-lg bg-[#292929] px-3 py-2 transition hover:bg-[#3a3a3a]"
              >
                <Play size={21} className="text-green-400" />
                <span className="leading-tight">
                  <span className="block text-[8px]">
                    GET IT ON
                  </span>
                  <span className="text-xs font-semibold">
                    Google Play
                  </span>
                </span>
              </a>

            </div>
          </div>

          {/* LOCATIONS */}

          <div>
            <h3 className="mb-5 text-[11px] font-bold text-gray-400">
              LOCATION
            </h3>

            <div className="space-y-4">

              {locations.map((location, index) => (
                <div key={index} className="flex gap-2.5">

                  <MapPin
                    size={14}
                    className="mt-0.5 shrink-0 fill-orange-400 text-orange-400"
                  />

                  <div>
                    <p className="text-[12px] font-semibold leading-[19px] text-gray-100">
                      {location.title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-gray-400">
                      {location.address}
                    </p>
                  </div>

                </div>
              ))}

              <Link
                href="/outlets"
                className="ml-[18px] inline-flex items-center gap-1 text-[11px] font-semibold text-orange-500 transition hover:text-orange-300"
              >
                See All Outlet
                <ExternalLink size={11} />
              </Link>

            </div>
          </div>

          {/* ABOUT US */}

          <div>
            <h3 className="mb-5 text-[11px] font-bold text-gray-400">
              ABOUT US
            </h3>

            <ul className="space-y-2.5">
              {aboutLinks.map((item) => (
                <li key={item}>
                  <Link
                    href={getPageUrl(item)}
                    className="text-xs text-gray-500 transition duration-200 hover:pl-1 hover:text-orange-400"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* POLICY */}

          <div>
            <h3 className="mb-5 text-[11px] font-bold text-gray-400">
              POLICY
            </h3>

            <ul className="space-y-2.5">
              {policyLinks.map((item) => (
                <li key={item}>
                  <Link
                    href={getPageUrl(item)}
                    className="text-xs text-gray-500 transition duration-200 hover:pl-1 hover:text-orange-400"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* DIVIDER */}

        <div className="border-t border-white/20" />

        {/* COPYRIGHT & SOCIAL */}

        <div className="flex flex-col justify-between gap-5 py-5 sm:flex-row sm:items-center">

          {/* COPYRIGHT */}

          <div className="text-[11px] leading-5 text-gray-300">
            <p>
              © {new Date().getFullYear()} Apple Gadgets. All Rights Reserved.
            </p>

            <p>
              Developed by{" "}
              <a
                href="#"
                className="text-orange-500 underline underline-offset-2 hover:text-orange-300"
              >
                Nextlab
              </a>
            </p>
          </div>

          {/* SOCIAL LINKS */}

     <div className="flex flex-wrap items-center gap-2">

  <a
    href="https://wa.me/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="WhatsApp"
    className="mr-1 flex items-center gap-1.5 rounded-full bg-[#20c768] px-3 py-2 text-white transition hover:bg-green-600"
  >
    <FaWhatsapp size={16} />
    <span className="text-[10px] font-semibold">
      WhatsApp
    </span>
  </a>

  {[
    {
      icon: FaFacebookF,
      label: "Facebook",
      href: "#",
    },
    {
      icon: FaInstagram,
      label: "Instagram",
      href: "#",
    },
    {
      icon: FaLinkedinIn,
      label: "LinkedIn",
      href: "#",
    },
    {
      icon: FaYoutube,
      label: "YouTube",
      href: "#",
    },
  ].map(({ icon: Icon, label, href }) => (
    <a
      key={label}
      href={href}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-400 text-white transition hover:border-orange-400 hover:bg-orange-500"
    >
      <Icon size={16} />
    </a>
  ))}

</div>

        </div>

        <div className="border-t border-white/20" />

        {/* BOTTOM CATEGORY LINKS */}

        <div className="grid grid-cols-2 gap-x-5 gap-y-8 py-9 sm:grid-cols-3 lg:grid-cols-6 lg:gap-7">

          {footerCategories.map((category) => (
            <div key={category.title}>

              <h3 className="mb-3 text-[11px] font-bold text-gray-100">
                {category.title}
              </h3>

              <ul className="space-y-2.5">
                {category.links.map((item) => (
                  <li key={item}>
                    <Link
                      href={getCategoryUrl(item)}
                      className="text-xs text-gray-500 transition duration-200 hover:pl-1 hover:text-orange-400"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>

            </div>
          ))}

        </div>

      </div>
    </footer>
  );
}

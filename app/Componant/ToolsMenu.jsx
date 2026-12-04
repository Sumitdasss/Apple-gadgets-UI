
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Cpu,
  GitCompareArrows,
} from "lucide-react";

export default function ToolsMenu({ onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const tools = [
    {
      name: "PC Builder",
      description: "Build your dream PC",
      href: "/tools/pc-builder",
      icon: Cpu,
    },
    {
      name: "Compare Products",
      description: "Compare your favourite products",
      href: "/Compair",
      icon: GitCompareArrows,
    },
  ];

  const handleNavigate = () => {
    setMobileOpen(false);
    onNavigate?.();
  };

  return (
    <div className="relative shrink-0">

      {/* Desktop Hover Menu */}
      <div className="group relative hidden lg:block">

        <button
          type="button"
          className="flex h-10 items-center gap-2 rounded-full
          bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500
          px-5 text-[12px] font-extrabold text-white
          shadow-md shadow-purple-500/20
          transition-all duration-300 hover:scale-105
          hover:shadow-lg hover:shadow-purple-500/30"
        >
          Tools

          <ChevronDown
            size={15}
            className="transition-transform duration-300
            group-hover:rotate-180"
          />
        </button>

        {/* Desktop Dropdown */}
        <div
          className="invisible absolute right-0 top-full z-[10010]
          w-[270px] translate-y-2 pt-3 opacity-0
          transition-all duration-200
          group-hover:visible group-hover:translate-y-0
          group-hover:opacity-100
          group-focus-within:visible
          group-focus-within:translate-y-0
          group-focus-within:opacity-100"
        >
          <div className="overflow-hidden rounded-2xl
            border border-slate-200 bg-white p-2
            shadow-[0_20px_50px_rgba(15,23,42,0.18)]
            dark:border-white/10 dark:bg-[#111113]">

            <div className="px-3 py-3">
              <p className="text-[10px] font-extrabold uppercase
                tracking-[0.18em] text-purple-500">
                Explore Tools
              </p>

              <p className="mt-1 text-sm font-extrabold">
                Smart Shopping Tools
              </p>
            </div>

            {tools.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  prefetch={false}
                  onClick={handleNavigate}
                  className="group/item flex items-center gap-3
                  rounded-xl px-3 py-3 transition
                  hover:bg-purple-50
                  dark:hover:bg-purple-500/10"
                >
                  <span className="flex h-10 w-10 shrink-0
                    items-center justify-center rounded-xl
                    bg-purple-50 text-purple-600
                    transition group-hover/item:bg-purple-100
                    dark:bg-purple-500/10 dark:text-purple-300">
                    <Icon size={19} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px]
                      font-extrabold text-[#18263D]
                      dark:text-white">
                      {item.name}
                    </span>

                    <span className="mt-1 block text-[10px]
                      text-slate-500 dark:text-slate-400">
                      {item.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Click Menu */}
      <div className="relative lg:hidden">

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle tools menu"
          className="flex h-9 items-center gap-2 rounded-full
          bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500
          px-4 text-[11px] font-extrabold text-white
          shadow-md shadow-purple-500/20 active:scale-95"
        >
          Tools

          <ChevronDown
            size={14}
            className={`transition-transform duration-200
              ${mobileOpen ? "rotate-180" : ""}`}
          />
        </button>

        {mobileOpen && (
          <div
            className="absolute right-0 top-full z-[10010]
            mt-3 w-[260px] overflow-hidden rounded-2xl
            border border-slate-200 bg-white p-2
            shadow-[0_20px_50px_rgba(15,23,42,0.2)]
            dark:border-white/10 dark:bg-[#111113]"
          >
            <p className="px-3 py-2 text-[10px]
              font-extrabold uppercase tracking-widest
              text-purple-500">
              Explore Tools
            </p>

            {tools.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  prefetch={false}
                  onClick={handleNavigate}
                  className="flex items-center gap-3 rounded-xl
                  px-3 py-3 transition
                  hover:bg-purple-50
                  dark:hover:bg-purple-500/10"
                >
                  <span className="flex h-10 w-10 shrink-0
                    items-center justify-center rounded-xl
                    bg-purple-50 text-purple-600
                    dark:bg-purple-500/10 dark:text-purple-300">
                    <Icon size={19} />
                  </span>

                  <span>
                    <span className="block text-[13px]
                      font-extrabold text-[#18263D]
                      dark:text-white">
                      {item.name}
                    </span>

                    <span className="mt-1 block text-[10px]
                      text-slate-500 dark:text-slate-400">
                      {item.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}

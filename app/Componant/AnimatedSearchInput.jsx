"use client";

import { useEffect, useState } from "react";

const TYPE_SPEED = 90; // প্রতি অক্ষর টাইপ হওয়ার সময় (ms)
const DELETE_SPEED = 45; // প্রতি অক্ষর মোছার সময়
const HOLD_TIME = 1400; // পুরো নাম দেখানোর পর অপেক্ষা
const NEXT_DELAY = 300; // পরের ক্যাটাগরি শুরুর আগে অপেক্ষা

export default function AnimatedSearchInput({
  categories = [],
  fallback = "Search products, brands and more...",
  prefix = "Search for ",
  value,
  ...inputProps
}) {
  const [state, setState] = useState({ index: 0, length: 0, deleting: false });

  // শুধু মেইন (root) ক্যাটাগরির নাম, child / sub-child নয়
  const names = categories
    .map((category) => String(category?.name || "").trim())
    .filter(Boolean);

  const count = names.length;
  const word = count ? names[state.index % count] : "";
  const letters = Array.from(word);
  const letterCount = letters.length;
  const isTyping = Boolean(value); // ইউজার কিছু লিখলে অ্যানিমেশন থেমে থাকবে

  useEffect(() => {
    if (!count || isTyping) return;

    const { length, deleting } = state;
    let delay = deleting ? DELETE_SPEED : TYPE_SPEED;
    let next;

    if (!deleting && length >= letterCount) {
      delay = HOLD_TIME;
      next = { ...state, deleting: true };
    } else if (deleting && length <= 0) {
      delay = NEXT_DELAY;
      next = { index: (state.index + 1) % count, length: 0, deleting: false };
    } else {
      next = { ...state, length: length + (deleting ? -1 : 1) };
    }

    const timer = setTimeout(() => setState(next), delay);
    return () => clearTimeout(timer);
  }, [state, count, letterCount, isTyping]);

  const placeholder = count
    ? `${prefix}${letters.slice(0, state.length).join("")}|`
    : fallback;

  return <input {...inputProps} value={value} placeholder={placeholder} />;
}
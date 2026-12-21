"use client";

import { useSyncExternalStore } from "react";
import type { CourseClass } from "@/content";

/**
 * Turma escolhida no formulário de inscrição.
 * Os botões dos cartões de turma gravam aqui, e o formulário já abre com a cidade marcada.
 */
let selected = "";
const listeners = new Set<() => void>();

export const classKey = (c: CourseClass) => `${c.dateISO}|${c.city}`;

export function selectClass(key: string) {
  selected = key;
  listeners.forEach((l) => l());
}

export function useSelectedClass() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => selected,
    () => "",
  );
}

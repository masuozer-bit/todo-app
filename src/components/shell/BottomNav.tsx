"use client";

import { CalendarDays, MoreHorizontal, Repeat, Sun } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";
import type { ViewKind } from "@/hooks/useDashboardView";

const PLACES: { kind: ViewKind; label: string; icon: React.ElementType }[] = [
  { kind: "habits", label: "Habits", icon: Repeat },
  { kind: "today", label: "Today", icon: Sun },
  { kind: "week", label: "This Week", icon: CalendarDays },
];

/**
 * The phone keeps its navigation at the bottom: three places and "More" for
 * the other views and the lists. Nothing here adds anything; the phone only
 * shows and ticks. Habits come first, as they do in the side navigation.
 */
export default function BottomNav({
  view,
  onSelectView,
  onMore,
}: {
  view: ViewKind;
  onSelectView: (kind: ViewKind) => void;
  onMore: () => void;
}) {
  const { t } = useI18n();
  // A list or "All Tasks" is reached through "More", so "More" says where you are
  const elsewhere = !PLACES.some((place) => place.kind === view);

  return (
    <nav className="tab-bar md:hidden" aria-label={t("Views")}>
      {PLACES.map(({ kind, label, icon: Icon }) => (
        <Item key={kind} current={view === kind ? "page" : undefined} label={t(label)} onClick={() => onSelectView(kind)}>
          <Icon size={20} />
        </Item>
      ))}

      <Item current={elsewhere ? "true" : undefined} label={t("More")} onClick={onMore}>
        <MoreHorizontal size={20} />
      </Item>
    </nav>
  );
}

function Item({
  current,
  label,
  onClick,
  children,
}: {
  /** "page" on the place you are on, "true" on "More" while you are somewhere behind it. */
  current?: "page" | "true";
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="tab-bar-item"
      style={current ? { color: "var(--accent)" } : undefined}
      aria-current={current}
    >
      {children}
      <span className="text-xs">{label}</span>
    </button>
  );
}

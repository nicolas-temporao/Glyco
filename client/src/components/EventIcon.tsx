import { Utensils, Syringe, Footprints } from "lucide-react";
import type { HealthEventType } from "../types/event";

const icons = { meal: Utensils, insulin: Syringe, exercise: Footprints };

export default function EventIcon({ type }: { type: HealthEventType }) {
  const Icon = icons[type];
  return (
    <span className={"event-icon " + type}>
      <Icon size={18} />
    </span>
  );
}

import {
  faBook,
  faFeatherPointed,
  faNoteSticky,
  faBell,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { NoteType } from "./types";

export const NOTE_TYPES: {
  key: NoteType;
  label: string;
  icon: IconDefinition;
  color: string;
}[] = [
  { key: "diary", label: "Diary", icon: faBook, color: "#7B4FE0" },
  { key: "story", label: "Story", icon: faFeatherPointed, color: "#E63A8F" },
  { key: "note", label: "Note", icon: faNoteSticky, color: "#F6A623" },
  { key: "reminder", label: "Reminder", icon: faBell, color: "#17C989" },
];

export function getNoteTypeMeta(type: NoteType) {
  return NOTE_TYPES.find((t) => t.key === type) ?? NOTE_TYPES[2];
}

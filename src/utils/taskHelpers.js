import { PRIORITIES, STATUSES, TAG_PALETTE } from "@/constants/taskConstants";

export const cn = (...cs) => cs.filter(Boolean).join(" ");

export function tagColor(tag) {
  let h = 0;
  for (let i = 0; i < tag.length; i++)
    h = (h * 31 + tag.charCodeAt(i)) % TAG_PALETTE.length;
  return TAG_PALETTE[h];
}

export const getPriority = (v) =>
  PRIORITIES.find((p) => p.value === v) || PRIORITIES[2];

export const getStatus = (v) =>
  STATUSES.find((s) => s.value === v) || STATUSES[0];

"use client";
import { useTranslation } from "../../lib/i18n";

export default function LocalizedText({ k, fallback = "" }) {
  const { t } = useTranslation();
  const val = t(k);
  return val === k ? fallback : val;
}

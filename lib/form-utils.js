"use client";
import { useState } from "react";

export const generateUid = (prefix = "req") => {
  let rand = 1000;
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint16Array(1);
    crypto.getRandomValues(arr);
    rand = 1000 + (arr[0] % 9000);
  } else {
    rand = 1000 + (Date.now() % 9000);
  }
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
};

export const uid = generateUid; // Backward-compatible alias

export function useSimpleForm(initialValues = {}) {
  const [formValues, setFormValues] = useState(initialValues);

  const setField = (fieldName) => (fieldValue) => {
    setFormValues((prev) => ({
      ...prev,
      [fieldName]: fieldValue,
    }));
  };

  return [formValues, setField, setFormValues];
}

export const useForm = useSimpleForm; // Backward-compatible alias

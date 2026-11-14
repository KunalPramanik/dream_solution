"use client";
import { useState } from "react";

export const generateUid = (prefix = "req") =>
  `${prefix}-${Date.now().toString(36)}-${Math.floor(1000 + Math.random() * 9000)}`;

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

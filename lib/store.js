"use client";
import { useEffect, useState } from "react";

export const uid = (p) => p + "-" + Math.floor(1000 + Math.random() * 9000);

export const call = async (url, method = "GET", body) => {
  try {
    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    return await r.json();
  } catch {
    return { error: "Network error" };
  }
};

const ping = () => window.dispatchEvent(new Event("ds"));

export const put = (k, item) =>
  call("/api/db/" + k, "POST", { op: "upsert", item }).then((r) => {
    ping();
    return r;
  });

export const del = (k, id) =>
  call("/api/db/" + k, "POST", { op: "remove", id }).then((r) => {
    ping();
    return r;
  });

export const setDBObj = (k, data) =>
  call("/api/db/" + k, "POST", { op: "set", data }).then((r) => {
    ping();
    return r;
  });

export function useDB(k, ms = 5000) {
  const [v, setV] = useState([]);
  useEffect(() => {
    let on = true;
    const r = async () => {
      const d = await call("/api/db/" + k);
      if (on && d && !d.error) setV(d);
    };
    r();
    const t = setInterval(r, ms);
    window.addEventListener("ds", r);
    return () => {
      on = false;
      clearInterval(t);
      window.removeEventListener("ds", r);
    };
  }, [k]);
  return v;
}

export const useForm = (i) => {
  const [f, s] = useState(i);
  return [f, (k) => (v) => s((o) => ({ ...o, [k]: v })), s];
};

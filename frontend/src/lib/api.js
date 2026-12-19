import { useCallback, useEffect, useState } from "react";

export const api = async (path, options = {}) => {
  const token = localStorage.getItem("crumb-token");
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (response.status === 401 && path !== "/auth/login") {
    localStorage.removeItem("crumb-token");
    window.dispatchEvent(new Event("auth-expired"));
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
};

export const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
export const dateLabel = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
export const inputDate = () => new Date().toISOString().slice(0, 10);
export const useData = (path, refresh) => {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      setData(await api(path));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [path, refresh]);
  useEffect(() => {
    load();
  }, [load]);
  return [data, load, error];
};

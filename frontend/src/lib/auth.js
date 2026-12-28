"use client";

import { getPublicApiBase } from "./api";

const ACCESS_KEY = "prm_sribit_access_token";
const REFRESH_KEY = "prm_sribit_refresh_token";

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(REFRESH_KEY);
}

export function saveTokens(tokens) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ACCESS_KEY, tokens.access);
  window.sessionStorage.setItem(REFRESH_KEY, tokens.refresh);
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ACCESS_KEY);
  window.sessionStorage.removeItem(REFRESH_KEY);
}

async function tryRefreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const res = await fetch(`${getPublicApiBase()}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      clearTokens();
      return null;
    }
    const data = await res.json();
    if (!data.access) {
      clearTokens();
      return null;
    }
    window.sessionStorage.setItem(ACCESS_KEY, data.access);
    return data.access;
  } catch {
    return null;
  }
}

/**
 * Wrapper fetch dengan header Authorization: Bearer <access>.
 * Jika token akses kedaluwarsa (401), otomatis mencoba refresh sekali.
 * Jika refresh juga gagal, token dihapus agar UI mengarahkan ke /masuk.
 */
export async function authFetch(path, init = {}) {
  const base = getPublicApiBase();
  const url = `${base}${path}`;

  const makeHeaders = (token) => {
    const headers = new Headers(init.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  };

  let token = getAccessToken();
  let res = await fetch(url, { ...init, headers: makeHeaders(token) });

  if (res.status === 401 && getRefreshToken()) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      token = newToken;
      res = await fetch(url, { ...init, headers: makeHeaders(token) });
    }
  }

  return res;
}

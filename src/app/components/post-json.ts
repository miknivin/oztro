/* ── POSTing JSON to this site's API routes, from the browser ── */
export type Reply<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export async function postJson<T>(url: string, body: unknown): Promise<Reply<T>> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => null);
    if (res.ok && data) return { ok: true, data: data as T };
    return { ok: false, status: res.status, error: data?.error ?? "Something went wrong. Please try again." };
  } catch {
    return { ok: false, status: 0, error: "We couldn't reach the shop. Check your connection and try again." };
  }
}

/* Ends the sign-in on this device, then loads `then` */
export async function signOut(then: string) {
  await postJson("/api/account/sign-out", {});
  window.location.assign(then);
}

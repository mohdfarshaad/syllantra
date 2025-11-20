export async function http(path: string, options: any = {}) {
  const token =
    typeof document !== "undefined" ? document.cookie.split("token=")[1] : "";

  const res = await fetch(`${process.env.NEXT_PUBLIC_API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    if (typeof window !== "undefined") window.location.href = "/auth/login";
  }

  return res;
}

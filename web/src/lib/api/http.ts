/* eslint-disable @typescript-eslint/no-explicit-any */
export async function http(
  url: string,
  options: {
    method?: string;
    headers?: Record<string, string>;
    body?: any;
  } = {}
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const fullUrl = `${process.env.NEXT_PUBLIC_API_URL}${url}`;

  let res = await fetch(fullUrl, {
    ...options,
    headers,
    credentials: "include",
  });

  // If access token expired, try refresh ONCE
  if (res.status === 401) {
    console.log("🔄 Attempting token refresh...");

    const refreshRes = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
      {
        method: "POST",
        credentials: "include",
      }
    );

    console.log("Refresh Response: ", refreshRes);

    if (!refreshRes.ok) {
      console.log("❌ Token refresh failed");
      return res;
    }

    console.log("✅ Token refresh successful");

    // Retry original request
    res = await fetch(fullUrl, {
      ...options,
      headers,
      credentials: "include",
    });
  }

  return res;
}

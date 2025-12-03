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

  // Handle 401 Unauthorized - try to refresh token
  if (res.status === 401) {
    console.log("🔄 Attempting token refresh...");

    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      console.log("❌ No refresh token available");
      // Just return the 401 response - let components handle it
      return res;
    }

    try {
      const refreshRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
          credentials: "include",
        }
      );

      if (!refreshRes.ok) {
        console.log("❌ Token refresh failed");
        localStorage.removeItem("refreshToken");
        return res;
      }

      const newTokens = await refreshRes.json();
      console.log("✅ Token refresh successful");

      const newRefreshToken: string = newTokens.data.data.refreshToken;

      console.log(refreshRes);
      console.log(newRefreshToken);

      if (newRefreshToken) {
        localStorage.setItem("refreshToken", newRefreshToken);
      }

      res = await fetch(fullUrl, {
        ...options,
        headers,
        credentials: "include",
      });
    } catch (error) {
      console.error("❌ Token refresh error:", error);
    }
  }

  return res;
}

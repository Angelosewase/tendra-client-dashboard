import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

// HTTP action to validate existing auth token
http.route({
  path: "/validateToken",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const token = request.headers.get("Authorization")?.replace("Bearer ", "");
    
    if (!token) {
      return new Response(JSON.stringify({ valid: false }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Validate token with existing API
    try {
      const apiUrl = process.env.API_URL || "http://localhost:3030/api";
      const response = await fetch(`${apiUrl}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return new Response(JSON.stringify({ valid: false }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }

      const user = await response.json();
      return new Response(
        JSON.stringify({ valid: true, userId: user.id || user._id }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    } catch (error) {
      return new Response(JSON.stringify({ valid: false }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
  }),
});

export default http;


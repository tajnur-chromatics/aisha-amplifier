import crypto from "crypto";
import { jwtDecode } from "jwt-decode";
import { NextRequest, NextResponse } from "next/server";

interface JWTPayload {
  exp?: number;
  [key: string]: unknown;
}

export async function GET(request: NextRequest) {
  try {
    // Extract token from Authorization header
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized - No token provided" }, { status: 401 });
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix

    // Decode and verify token
    try {
      const decoded = jwtDecode<JWTPayload>(token);

      // Check if token has expired
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        return NextResponse.json({ error: "Unauthorized - Token expired" }, { status: 401 });
      }
    } catch {
      return NextResponse.json({ error: "Unauthorized - Invalid token" }, { status: 401 });
    }

    // Token is valid, generate Cloudinary signature
    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = "bento";
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;

    const signature = crypto
      .createHash("sha256")
      .update(paramsToSign + process.env.CLOUDINARY_API_SECRET)
      .digest("hex");

    return NextResponse.json({
      timestamp,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    console.error("Error in sign-upload endpoint:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

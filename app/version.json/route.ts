export const dynamic = "force-static";

// An open app compares this with its own build to notice a new release.
export function GET() {
  return Response.json({ build: process.env.NEXT_PUBLIC_BUILD_ID });
}

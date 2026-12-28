import { connectDb } from "@/lib/db";
import { PhotoModel } from "@/models/admin";

/** Public photos that were uploaded in the admin. Each upload has a new address, so browsers may keep it. */
export async function GET(_: Request, { params }: RouteContext<"/api/media/[id]">) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id) || !process.env.MONGODB_URI) return new Response("Not found", { status: 404 });
  await connectDb();
  const photo = await PhotoModel.findById(id);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo.data), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
}

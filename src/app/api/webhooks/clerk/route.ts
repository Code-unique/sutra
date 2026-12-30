import { Webhook } from "svix";
import { headers } from "next/headers";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

type ClerkEvent = {
  type: "user.created" | "user.updated" | "user.deleted";
  data: {
    id: string;
    email_addresses: { id: string; email_address: string }[];
    primary_email_address_id?: string;
    first_name?: string | null;
    last_name?: string | null;
    image_url?: string;
    public_metadata?: { role?: "admin" | "student" };
  };
};

export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) return new Response("Missing webhook secret", { status: 500 });

  const payload = await req.text();
  const h = await headers();
  const svixHeaders = {
    "svix-id": h.get("svix-id")!,
    "svix-timestamp": h.get("svix-timestamp")!,
    "svix-signature": h.get("svix-signature")!,
  };

  let evt: ClerkEvent;
  try {
    evt = new Webhook(secret).verify(payload, svixHeaders) as ClerkEvent;
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  await connectDB();

  if (evt.type === "user.created" || evt.type === "user.updated") {
    const { id, email_addresses, primary_email_address_id, first_name, last_name, image_url, public_metadata } = evt.data;
    const email =
      email_addresses.find((e) => e.id === primary_email_address_id)?.email_address ??
      email_addresses[0]?.email_address ??
      "";

    await User.findOneAndUpdate(
      { clerkId: id },
      {
        $set: {
          clerkId: id,
          email,
          firstName: first_name ?? undefined,
          lastName: last_name ?? undefined,
          avatar: image_url ?? undefined,
          role: public_metadata?.role ?? "student",
        },
        $setOnInsert: { enrolledClasses: [] },
      },
      { upsert: true }
    );
  }

  if (evt.type === "user.deleted") {
    await User.deleteOne({ clerkId: evt.data.id });
  }

  return new Response("ok", { status: 200 });
}
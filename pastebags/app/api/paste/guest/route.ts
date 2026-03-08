import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { nanoid } from "nanoid";

const GUEST_WALLET = "guest";

function getAdmin() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
}

export async function POST(req: NextRequest) {
    const { title, content } = await req.json();

    if (!title?.trim() || content === undefined) {
        return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const supabaseAdmin = getAdmin();

    // Get or create the sentinel guest user
    let { data: guestUser } = await supabaseAdmin
        .from("users")
        .select("id")
        .eq("wallet_address", GUEST_WALLET)
        .single();

    if (!guestUser) {
        const { data: created } = await supabaseAdmin
            .from("users")
            .insert({ wallet_address: GUEST_WALLET, username: "Guest" })
            .select("id")
            .single();
        guestUser = created;
    }

    if (!guestUser) {
        return NextResponse.json({ error: "Failed to resolve guest user" }, { status: 500 });
    }

    const slug = nanoid(5);

    const { data, error } = await supabaseAdmin
        .from("pastes")
        .insert({
            user_id: guestUser.id,
            title: title.trim(),
            content,
            slug,
            is_public: true, // Guest pastes are always public
            expires_at: null,
        })
        .select()
        .single();

    if (error) {
        if (error.code === "23505") {
            return NextResponse.json(
                { error: "Slug collision, please try again." },
                { status: 409 }
            );
        }
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
}

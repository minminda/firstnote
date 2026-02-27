import { NextRequest, NextResponse } from "next/server";
import { getAllPosts, createPost } from "@/lib/posts";

export async function GET() {
  const posts = await getAllPosts();
  return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { slug, title, date, excerpt, content, tags } = body;

  if (!slug || !title || !content) {
    return NextResponse.json(
      { error: "slug, title, content는 필수입니다." },
      { status: 400 }
    );
  }

  try {
    const newPost = await createPost({
      slug,
      title,
      date: date || new Date().toISOString().slice(0, 10),
      excerpt: excerpt || "",
      content,
      tags: tags || [],
    });
    return NextResponse.json(newPost, { status: 201 });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "오류가 발생했습니다.";
    const status = message.includes("duplicate") ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

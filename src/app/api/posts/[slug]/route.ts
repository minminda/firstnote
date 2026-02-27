import { NextRequest, NextResponse } from "next/server";
import { updatePost, deletePost, getPostBySlug } from "@/lib/posts";

type Ctx = { params: Promise<{ slug: string }> };

export async function PUT(request: NextRequest, { params }: Ctx) {
  const { slug } = await params;
  const body = await request.json();

  const existing = await getPostBySlug(slug);
  if (!existing) {
    return NextResponse.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
  }

  try {
    const updated = await updatePost(slug, {
      title: body.title,
      date: body.date,
      excerpt: body.excerpt,
      content: body.content,
      tags: body.tags,
    });
    return NextResponse.json(updated);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const { slug } = await params;

  const existing = await getPostBySlug(slug);
  if (!existing) {
    return NextResponse.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
  }

  try {
    await deletePost(slug);
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

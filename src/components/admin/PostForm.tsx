"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Post } from "@/lib/posts";

interface Props {
  initialData?: Post;
  mode: "new" | "edit";
}

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s가-힣-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function PostForm({ initialData, mode }: Props) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    title: initialData?.title ?? "",
    slug: initialData?.slug ?? "",
    date: initialData?.date ?? today,
    excerpt: initialData?.excerpt ?? "",
    tags: initialData?.tags.join(", ") ?? "",
    content: initialData?.content ?? "",
  });
  const [slugManual, setSlugManual] = useState(mode === "edit");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleTitleChange(value: string) {
    setForm((f) => ({
      ...f,
      title: value,
      slug: slugManual ? f.slug : toSlug(value),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const payload = {
      ...form,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    const url =
      mode === "new" ? "/api/posts" : `/api/posts/${initialData!.slug}`;
    const method = mode === "new" ? "POST" : "PUT";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? "오류가 발생했습니다.");
      setSubmitting(false);
    }
  }

  const inputCls =
    "w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";
  const labelCls = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-8"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        어드민으로
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
        {mode === "new" ? "새 글 작성" : "글 편집"}
      </h1>

      {error && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* 제목 */}
        <div>
          <label className={labelCls}>
            제목 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="글 제목을 입력하세요"
            required
            className={inputCls}
          />
        </div>

        {/* 슬러그 */}
        <div>
          <label className={labelCls}>
            URL 슬러그 <span className="text-red-500">*</span>
            {mode === "new" && (
              <span className="ml-2 text-xs text-gray-400 dark:text-gray-500 font-normal">
                (제목에서 자동 생성)
              </span>
            )}
          </label>
          <input
            type="text"
            value={form.slug}
            onChange={(e) => {
              setSlugManual(true);
              set("slug", e.target.value);
            }}
            placeholder="url-slug"
            required
            disabled={mode === "edit"}
            className={`${inputCls} ${mode === "edit" ? "opacity-50 cursor-not-allowed" : ""}`}
          />
          {mode === "edit" && (
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              슬러그는 생성 후 변경할 수 없습니다.
            </p>
          )}
        </div>

        {/* 날짜 + 태그 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={labelCls}>날짜</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>
              태그
              <span className="ml-2 text-xs text-gray-400 dark:text-gray-500 font-normal">
                (쉼표로 구분)
              </span>
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => set("tags", e.target.value)}
              placeholder="Next.js, React, 웹개발"
              className={inputCls}
            />
          </div>
        </div>

        {/* 요약 */}
        <div>
          <label className={labelCls}>요약</label>
          <textarea
            value={form.excerpt}
            onChange={(e) => set("excerpt", e.target.value)}
            placeholder="글 목록에 표시될 짧은 요약"
            rows={2}
            className={`${inputCls} resize-none`}
          />
        </div>

        {/* 내용 */}
        <div>
          <label className={labelCls}>
            내용 (마크다운) <span className="text-red-500">*</span>
          </label>
          <textarea
            value={form.content}
            onChange={(e) => set("content", e.target.value)}
            placeholder={`## 소제목\n\n본문 내용을 입력하세요.\n\n- 리스트 항목\n- 리스트 항목\n\n\`\`\`typescript\n// 코드 블록\n\`\`\``}
            required
            rows={20}
            className={`${inputCls} font-mono text-xs leading-relaxed resize-y`}
          />
        </div>

        {/* 버튼 */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin"
            className="px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            취소
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? "저장 중..." : mode === "new" ? "글 발행" : "변경 저장"}
          </button>
        </div>
      </form>
    </main>
  );
}

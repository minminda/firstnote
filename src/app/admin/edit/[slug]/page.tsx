import { getPostBySlug } from "@/lib/posts";
import { notFound } from "next/navigation";
import PostForm from "@/components/admin/PostForm";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function EditPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return <PostForm mode="edit" initialData={post} />;
}

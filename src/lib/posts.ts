import { supabase } from "./supabase";

export interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  tags: string[];
}

export async function getAllPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw new Error(error.message);
  return data as Post[];
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .single();
  if (error) return undefined;
  return data as Post;
}

export async function createPost(post: Post): Promise<Post> {
  const { data, error } = await supabase
    .from("posts")
    .insert(post)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Post;
}

export async function updatePost(slug: string, updates: Partial<Post>): Promise<Post> {
  const { data, error } = await supabase
    .from("posts")
    .update(updates)
    .eq("slug", slug)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Post;
}

export async function deletePost(slug: string): Promise<void> {
  const { error } = await supabase.from("posts").delete().eq("slug", slug);
  if (error) throw new Error(error.message);
}

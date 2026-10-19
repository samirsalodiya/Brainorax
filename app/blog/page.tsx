import BlogHub from "@/components/blog-hub";
import { getPublicBlogPosts } from "@/lib/blog-cms";

export const dynamic = "force-dynamic";

export default async function BlogHubPage() {
  return <BlogHub posts={await getPublicBlogPosts()} />;
}

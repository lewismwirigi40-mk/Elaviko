import { serviceDb } from "@elaviko/db";
import { adminBlogSchema } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export async function listAdminBlogs() {
  return serviceDb.blogPost.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function createAdminBlog(input: unknown, actorId: string) {
  const body = adminBlogSchema.parse(input);
  const existing = await serviceDb.blogPost.findUnique({ where: { slug: body.slug } });
  if (existing) throw new AppError(409, "BLOG_EXISTS", "Blog slug already exists");

  const post = await serviceDb.blogPost.create({
    data: {
      slug: body.slug,
      title: body.title,
      excerpt: body.excerpt,
      contentMarkdown: body.contentMarkdown,
      coverImageUrl: body.coverImageUrl ?? null,
      tags: body.tags,
      isPublished: body.isPublished,
      isPlaceholder: body.isPlaceholder,
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
      publishedAt: body.isPublished ? new Date() : null,
    },
  });

  await logAdmin("admin.blog.create", post.id, actorId, { slug: post.slug });
  return post;
}

export async function updateAdminBlog(blogId: string, input: unknown, actorId: string) {
  const body = adminBlogSchema.partial().parse(input);
  const existing = await serviceDb.blogPost.findUnique({ where: { id: blogId } });
  if (!existing) throw new AppError(404, "BLOG_NOT_FOUND", "Blog post not found");

  const post = await serviceDb.blogPost.update({
    where: { id: blogId },
    data: {
      slug: body.slug,
      title: body.title,
      excerpt: body.excerpt,
      contentMarkdown: body.contentMarkdown,
      coverImageUrl: body.coverImageUrl,
      tags: body.tags,
      isPublished: body.isPublished,
      isPlaceholder: body.isPlaceholder,
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
      publishedAt:
        body.isPublished && !existing.publishedAt ? new Date() : existing.publishedAt,
    },
  });

  await logAdmin("admin.blog.update", post.id, actorId, { slug: post.slug });
  return post;
}

export async function deleteAdminBlog(blogId: string, actorId: string) {
  const existing = await serviceDb.blogPost.findUnique({ where: { id: blogId } });
  if (!existing) throw new AppError(404, "BLOG_NOT_FOUND", "Blog post not found");
  await serviceDb.blogPost.delete({ where: { id: blogId } });
  await logAdmin("admin.blog.delete", blogId, actorId, { slug: existing.slug });
  return { id: blogId };
}

async function logAdmin(action: string, entityId: string, actorId: string, after: object) {
  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });
  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorId,
        actorType: "admin",
        action,
        entityType: "BlogPost",
        entityId,
        after,
      },
    });
  }
}

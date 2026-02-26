import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, BookOpen } from "lucide-react"

const levelColors: Record<string, string> = {
  beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  intermediate: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  advanced: "bg-red-500/10 text-red-400 border-red-500/20",
}

export default async function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .single()

  if (!course) {
    notFound()
  }

  const { data: lessons } = await supabase
    .from("course_lessons")
    .select("*, posts(id, title, excerpt, created_at)")
    .eq("course_id", id)
    .order("sort_order", { ascending: true })

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-4 py-12 lg:px-8">
          <Link
            href="/courses"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Courses
          </Link>

          <span
            className={`mb-4 inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${levelColors[course.level] || ""}`}
          >
            {course.level}
          </span>

          <h1 className="mb-4 text-balance text-3xl font-bold text-foreground lg:text-4xl">
            {course.name}
          </h1>

          <p className="mb-10 text-pretty leading-relaxed text-muted-foreground">
            {course.description}
          </p>

          <h2 className="mb-6 text-xl font-semibold text-foreground">
            Lessons ({lessons?.length || 0})
          </h2>

          {lessons && lessons.length > 0 ? (
            <div className="flex flex-col gap-3">
              {lessons.map((lesson: { id: string; sort_order: number; posts: { id: string; title: string; excerpt: string | null; created_at: string } | null }, index: number) => (
                <Link
                  key={lesson.id}
                  href={`/posts/${lesson.posts?.id}`}
                  className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {lesson.posts?.title}
                    </h3>
                    {lesson.posts?.excerpt && (
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                        {lesson.posts.excerpt}
                      </p>
                    )}
                  </div>
                  <BookOpen className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <p className="text-muted-foreground">No lessons have been added to this course yet.</p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}

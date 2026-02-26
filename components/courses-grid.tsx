"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { BookOpen, ArrowRight } from "lucide-react"

interface Course {
  id: string
  name: string
  description: string
  level: string
  created_at: string
}

const levelColors: Record<string, string> = {
  beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  intermediate: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  advanced: "bg-red-500/10 text-red-400 border-red-500/20",
}

export function CoursesGrid() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchCourses = async () => {
      const { data } = await supabase
        .from("courses")
        .select("*")
        .order("created_at", { ascending: false })

      setCourses(data || [])
      setLoading(false)
    }
    fetchCourses()
  }, [supabase])

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold text-foreground">Courses</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border bg-card p-6">
              <div className="mb-3 h-5 w-1/4 rounded bg-muted" />
              <div className="mb-3 h-6 w-3/4 rounded bg-muted" />
              <div className="mb-2 h-4 w-full rounded bg-muted" />
              <div className="h-4 w-2/3 rounded bg-muted" />
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (courses.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold text-foreground">Courses</h1>
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold text-foreground">Coming Soon</h2>
          <p className="max-w-md text-muted-foreground">
            We are preparing amazing courses for you. Check back soon.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-foreground">Courses</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Link
            key={course.id}
            href={`/courses/${course.id}`}
            className="group flex flex-col rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
          >
            <span
              className={`mb-4 inline-flex w-fit rounded-full border px-3 py-1 text-xs font-medium capitalize ${levelColors[course.level] || ""}`}
            >
              {course.level}
            </span>
            <h3 className="mb-2 text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              {course.name}
            </h3>
            <p className="mb-4 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
              {course.description}
            </p>
            <span className="flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
              View Course <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

"use client"

import { useEffect, useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Plus, Trash2, Pencil, X, GripVertical } from "lucide-react"

interface Post {
  id: string
  title: string
}

interface CourseLesson {
  id: string
  post_id: string
  sort_order: number
  posts: Post | null
}

interface Course {
  id: string
  name: string
  description: string
  level: string
  created_at: string
}

export function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [level, setLevel] = useState("beginner")
  const [selectedPostIds, setSelectedPostIds] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [managingLessons, setManagingLessons] = useState<string | null>(null)
  const [courseLessons, setCourseLessons] = useState<CourseLesson[]>([])
  const supabase = createClient()

  const fetchCourses = useCallback(async () => {
    const { data } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false })
    setCourses(data || [])
    setLoading(false)
  }, [supabase])

  const fetchPosts = useCallback(async () => {
    const { data } = await supabase
      .from("posts")
      .select("id, title")
      .order("created_at", { ascending: false })
    setPosts(data || [])
  }, [supabase])

  const fetchCourseLessons = useCallback(async (courseId: string) => {
    const { data } = await supabase
      .from("course_lessons")
      .select("*, posts(id, title)")
      .eq("course_id", courseId)
      .order("sort_order", { ascending: true })
    setCourseLessons((data as CourseLesson[]) || [])
  }, [supabase])

  useEffect(() => {
    fetchCourses()
    fetchPosts()
  }, [fetchCourses, fetchPosts])

  const resetForm = () => {
    setName("")
    setDescription("")
    setLevel("beginner")
    setSelectedPostIds([])
    setEditingCourse(null)
    setShowForm(false)
  }

  const handleEdit = async (course: Course) => {
    setEditingCourse(course)
    setName(course.name)
    setDescription(course.description)
    setLevel(course.level)

    const { data: lessons } = await supabase
      .from("course_lessons")
      .select("post_id")
      .eq("course_id", course.id)
    setSelectedPostIds(lessons?.map((l: { post_id: string }) => l.post_id) || [])
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (editingCourse) {
      await supabase
        .from("courses")
        .update({
          name,
          description,
          level,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingCourse.id)

      // Remove old lessons and add new ones
      await supabase
        .from("course_lessons")
        .delete()
        .eq("course_id", editingCourse.id)

      if (selectedPostIds.length > 0) {
        await supabase.from("course_lessons").insert(
          selectedPostIds.map((postId, index) => ({
            course_id: editingCourse.id,
            post_id: postId,
            sort_order: index,
          }))
        )
      }
    } else {
      const { data: newCourse } = await supabase
        .from("courses")
        .insert({
          name,
          description,
          level,
          author_id: user.id,
        })
        .select()
        .single()

      if (newCourse && selectedPostIds.length > 0) {
        await supabase.from("course_lessons").insert(
          selectedPostIds.map((postId, index) => ({
            course_id: newCourse.id,
            post_id: postId,
            sort_order: index,
          }))
        )
      }
    }

    setSaving(false)
    resetForm()
    fetchCourses()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return
    await supabase.from("courses").delete().eq("id", id)
    fetchCourses()
  }

  const togglePostSelection = (postId: string) => {
    setSelectedPostIds((prev) =>
      prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]
    )
  }

  const handleManageLessons = async (courseId: string) => {
    setManagingLessons(courseId)
    await fetchCourseLessons(courseId)
  }

  const addLessonToCourse = async (postId: string) => {
    if (!managingLessons) return
    const maxOrder = courseLessons.length > 0
      ? Math.max(...courseLessons.map((l) => l.sort_order))
      : -1

    await supabase.from("course_lessons").insert({
      course_id: managingLessons,
      post_id: postId,
      sort_order: maxOrder + 1,
    })
    await fetchCourseLessons(managingLessons)
  }

  const removeLessonFromCourse = async (lessonId: string) => {
    if (!managingLessons) return
    await supabase.from("course_lessons").delete().eq("id", lessonId)
    await fetchCourseLessons(managingLessons)
  }

  const levelColors: Record<string, string> = {
    beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    intermediate: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    advanced: "bg-red-500/10 text-red-400 border-red-500/20",
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-xl bg-card" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Courses ({courses.length})</h2>
        <button
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Course
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-border bg-card p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">
              {editingCourse ? "Edit Course" : "Create New Course"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="course-name" className="mb-1.5 block text-sm font-medium text-foreground">
                Name
              </label>
              <input
                id="course-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-border bg-input px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Course name"
              />
            </div>

            <div>
              <label htmlFor="course-description" className="mb-1.5 block text-sm font-medium text-foreground">
                Description
              </label>
              <textarea
                id="course-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
                className="w-full rounded-lg border border-border bg-input px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Describe what this course covers..."
              />
            </div>

            <div>
              <label htmlFor="course-level" className="mb-1.5 block text-sm font-medium text-foreground">
                Level
              </label>
              <select
                id="course-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-lg border border-border bg-input px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            {posts.length > 0 && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Lessons (select existing posts)
                </label>
                <div className="max-h-48 overflow-y-auto rounded-lg border border-border bg-input p-2">
                  {posts.map((post) => (
                    <label
                      key={post.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-accent"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPostIds.includes(post.id)}
                        onChange={() => togglePostSelection(post.id)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <span className="text-sm text-foreground">{post.title}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {saving ? "Saving..." : editingCourse ? "Update Course" : "Create Course"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Manage Lessons Panel */}
      {managingLessons && (
        <div className="mb-8 rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">
              Manage Lessons - {courses.find((c) => c.id === managingLessons)?.name}
            </h3>
            <button
              onClick={() => setManagingLessons(null)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-4">
            <h4 className="mb-2 text-sm font-medium text-foreground">Current Lessons</h4>
            {courseLessons.length === 0 ? (
              <p className="text-sm text-muted-foreground">No lessons added yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {courseLessons.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    className="flex items-center gap-3 rounded-lg border border-border bg-input p-3"
                  >
                    <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </span>
                    <span className="flex-1 text-sm text-foreground">{lesson.posts?.title}</span>
                    <button
                      onClick={() => removeLessonFromCourse(lesson.id)}
                      className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remove ${lesson.posts?.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="mb-2 text-sm font-medium text-foreground">Add Lesson</h4>
            <div className="flex flex-col gap-1">
              {posts
                .filter((p) => !courseLessons.some((l) => l.post_id === p.id))
                .map((post) => (
                  <button
                    key={post.id}
                    onClick={() => addLessonToCourse(post.id)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {post.title}
                  </button>
                ))}
              {posts.filter((p) => !courseLessons.some((l) => l.post_id === p.id)).length === 0 && (
                <p className="text-sm text-muted-foreground">All posts are already added as lessons.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {courses.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <p className="text-muted-foreground">No courses yet. Create your first course.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-medium text-foreground">{course.name}</h3>
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${levelColors[course.level] || ""}`}
                  >
                    {course.level}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                  {course.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleManageLessons(course.id)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                >
                  Lessons
                </button>
                <button
                  onClick={() => handleEdit(course)}
                  className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  aria-label={`Edit ${course.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(course.id)}
                  className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`Delete ${course.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

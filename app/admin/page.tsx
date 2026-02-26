"use client"

import { useState } from "react"
import { FileText, BookOpen } from "lucide-react"
import { AdminPosts } from "@/components/admin/admin-posts"
import { AdminCourses } from "@/components/admin/admin-courses"

type Tab = "posts" | "courses"

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("posts")

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-foreground">Admin Panel</h1>

      <div className="mb-8 flex gap-2">
        <button
          onClick={() => setActiveTab("posts")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "posts"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-accent"
          }`}
        >
          <FileText className="h-4 w-4" />
          Manage Posts
        </button>
        <button
          onClick={() => setActiveTab("courses")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "courses"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-accent"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Manage Courses
        </button>
      </div>

      {activeTab === "posts" && <AdminPosts />}
      {activeTab === "courses" && <AdminCourses />}
    </section>
  )
}

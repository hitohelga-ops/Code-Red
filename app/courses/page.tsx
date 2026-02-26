import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { CoursesGrid } from "@/components/courses-grid"

export default function CoursesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <CoursesGrid />
      </main>
      <Footer />
    </div>
  )
}

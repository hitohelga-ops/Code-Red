import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PostsFeed } from "@/components/posts-feed"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <PostsFeed />
      </main>
      <Footer />
    </div>
  )
}

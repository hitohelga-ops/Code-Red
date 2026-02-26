import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import Image from "next/image"
import { BookOpen, Users, Globe } from "lucide-react"

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
          <div className="flex flex-col items-center gap-6 text-center">
            <Image
              src="/images/logo.png"
              alt="Code Red Logo"
              width={80}
              height={80}
              className="h-20 w-20 rounded-full object-cover"
            />
            <h1 className="text-balance text-4xl font-bold text-foreground">
              About <span className="text-primary">Code Red</span>
            </h1>
            <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">
              Code Red is a free educational platform dedicated to making programming
              knowledge accessible to everyone. We believe in the power of open
              education and strive to provide high-quality courses and lessons
              at no cost.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Free Courses</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                All our courses are completely free. Learn at your own pace with
                structured content from beginner to advanced.
              </p>
            </div>

            <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Community Driven</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Built by developers, for developers. Our community helps shape
                the content and direction of the platform.
              </p>
            </div>

            <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Open Access</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                No paywalls, no subscriptions. Just quality education available
                to anyone with an internet connection.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

import Navbar from "../components/Navbar"
import Hero from "../components/Hero"
import Card from "../components/Card"
import Footer from "../components/Footer"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />

        <section className="max-w-7xl mx-auto px-4 py-10 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card title="AI Matching" description="Matches jobs using AI based on your skills and experience." />
            <Card title="Skill Gap Analysis" description="Identify missing skills and certification paths quickly." />
            <Card title="Career Insights" description="View recommended roles and upskilling opportunities." />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
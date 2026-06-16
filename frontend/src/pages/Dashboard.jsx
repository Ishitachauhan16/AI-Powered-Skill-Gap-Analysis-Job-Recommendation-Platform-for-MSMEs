import Navbar from "../components/Navbar"
import Footer from "../components/Footer"

export default function Dashboard() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-semibold text-gray-900 mb-4">Dashboard</h1>
        <p className="text-gray-600 max-w-3xl">
          View your job matches, skill gaps, and recommended career growth paths in one place.
        </p>
      </main>
      <Footer />
    </div>
  )
}
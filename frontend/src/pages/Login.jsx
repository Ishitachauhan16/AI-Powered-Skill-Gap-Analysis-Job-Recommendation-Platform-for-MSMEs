import Navbar from "../components/Navbar"
import Footer from "../components/Footer"

export default function Login() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-semibold text-gray-900 mb-4">Login</h1>
        <p className="text-gray-600 max-w-3xl">
          Enter your credentials to continue and access your personalized job recommendations.
        </p>
      </main>
      <Footer />
    </div>
  )
}
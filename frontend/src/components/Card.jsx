export default function Card({ title, description }) {
  return (
    <div className="border p-4 rounded shadow">
      
      <h2 className="font-bold">{title}</h2>
      <p>{description}</p>
    </div>
  )
}
import Captain from '@/components/Captain'

export const metadata = { title: 'Captain only', robots: { index: false, follow: false } }

// The owner's page. Nothing on the site links here, and every save is checked again by the server and the database.
export default function CaptainPage() {
  return <Captain />
}

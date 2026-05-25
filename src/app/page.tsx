import { redirect } from 'next/navigation'

export default function RootPage() {
  // The root domain is not a tenant — redirect to admin
  redirect('/admin/login')
}

import { Construction } from "lucide-react"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { buttonVariants } from "@/components/ui/button"

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState icon={<Construction />} title="Not built yet" description="This page comes next. Its parts are ready on /components." action={<a href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>Go home</a>} />
    </>
  )
}

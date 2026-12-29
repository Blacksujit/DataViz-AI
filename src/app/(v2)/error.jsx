"use client"
import { Button } from "@/ui/button"

// Without this a crash leaves a blank page. The file never leaves the browser, so the person has to pick it again.
export default function Failed({ reset }) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-start gap-4 px-4 py-24">
      <h1 className="text-2xl font-bold">Something broke on this page.</h1>
      <p className="text-sm text-muted-foreground">Your file was not uploaded anywhere. Try again, and choose it once more if asked.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  )
}

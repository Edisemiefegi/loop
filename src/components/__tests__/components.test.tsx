import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { Button } from "@/components/ui/button"
import { TagInput } from "@/components/forms/tag-input"
import { ChipGroup } from "@/components/ui/chip"

it("disables a loading button and marks it busy", () => {
  render(<Button loading>Save</Button>)
  const b = screen.getByRole("button", { name: /save/i })
  expect(b).toBeDisabled()
  expect(b).toHaveAttribute("aria-busy", "true")
})

it("adds tags on Enter and removes the last on Backspace", () => {
  function Demo() {
    const [tags, setTags] = useState<string[]>(["one"])
    return <TagInput label="Tags" value={tags} onChange={setTags} />
  }
  render(<Demo />)
  const input = screen.getByLabelText("Tags")
  fireEvent.change(input, { target: { value: "two" } })
  fireEvent.keyDown(input, { key: "Enter" })
  expect(screen.getByRole("button", { name: "Remove two" })).toBeInTheDocument()
  fireEvent.keyDown(input, { key: "Backspace" })
  expect(screen.queryByRole("button", { name: "Remove two" })).not.toBeInTheDocument()
})

it("marks the chosen chip as pressed", () => {
  render(<ChipGroup label="Kind" value="a" onChange={() => {}} options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />)
  expect(screen.getByRole("button", { name: "A" })).toHaveAttribute("aria-pressed", "true")
  expect(screen.getByRole("button", { name: "B" })).toHaveAttribute("aria-pressed", "false")
})

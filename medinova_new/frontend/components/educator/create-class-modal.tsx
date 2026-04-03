"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface CreateClassModalProps {
  isOpen: boolean
  onClose: () => void
  onClassCreated: (newClass: { name: string; description: string }) => void
}

export default function CreateClassModal({ isOpen, onClose, onClassCreated }: CreateClassModalProps) {
  const [className, setClassName] = useState("")
  const [classDescription, setClassDescription] = useState("")

  const handleCreateClass = () => {
    if (className.trim() === "") {
      // Add more robust validation as needed
      alert("Class Name cannot be empty.")
      return
    }
    onClassCreated({ name: className, description: classDescription })
    setClassName("")
    setClassDescription("")
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Class</DialogTitle>
          <DialogDescription>
            Enter the details for your new class. The class year will be automatically set to the current year.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="class-name" className="text-right">
              Class Name
            </Label>
            <Input
              id="class-name"
              placeholder="e.g., Cardiology Fundamentals"
              className="col-span-3"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="class-description" className="text-right">
              Description
            </Label>
            <Textarea
              id="class-description"
              placeholder="A brief description of the class."
              className="col-span-3"
              value={classDescription}
              onChange={(e) => setClassDescription(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleCreateClass}>Create Class</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


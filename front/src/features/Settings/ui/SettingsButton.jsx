import {
  Button, Dialog,
  DialogTrigger
} from "@shared/ui"
import { Settings } from "lucide-react"
import { useState } from "react"
import { SettingsModal } from "./SettingsModal"

export function SettingsButton() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon">
          <Settings />
        </Button>
      </DialogTrigger>
      <SettingsModal />
    </Dialog>
  )
}

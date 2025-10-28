import {
  DialogContent,
  DialogDescription,
  DialogTitle,
  SidebarProvider
} from "@shared/ui"

import { settings_config } from "../config/settings.config"
import { SettingsContent } from "./SettingsContent"
import { SettingsSidebar } from "./SettingsSidebar"

export const SettingsModal = () => {
  return (
    <DialogContent className="overflow-hidden p-0 md:max-h-[500px] md:max-w-[700px] lg:max-w-[800px]">
      <DialogTitle className="sr-only">Settings</DialogTitle>
      <DialogDescription className="sr-only">
        Customize your settings here.
      </DialogDescription>
      <SidebarProvider className="items-start">
        <SettingsSidebar data={settings_config} />
        <SettingsContent />
      </SidebarProvider>
    </DialogContent>
  )
}

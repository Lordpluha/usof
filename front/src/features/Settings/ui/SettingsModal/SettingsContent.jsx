import { SecuritySettings } from "../SecuritySettings"
import { SettingsContentBreadcrumbs } from "./SettingsContentBreadcrumbs"

export const SettingsContent = () => {
  // Получаем активный раздел из состояния сайдбара или URL
  // Пока что показываем Security по умолчанию
  const activeSection = "Security"

  const renderContent = () => {
    switch (activeSection) {
      case "Security":
        return <SecuritySettings />
      case "Notifications":
        return <div>Notifications settings coming soon...</div>
      case "Appearance":
        return <div>Appearance settings coming soon...</div>
      case "Language & region":
        return <div>Language & region settings coming soon...</div>
      case "Privacy & visibility":
        return <div>Privacy & visibility settings coming soon...</div>
      case "Advanced":
        return <div>Advanced settings coming soon...</div>
      default:
        return <SecuritySettings />
    }
  }

  return (
    <main className="flex h-[480px] flex-1 flex-col overflow-hidden">
      <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center gap-2 px-4">
          <SettingsContentBreadcrumbs />
        </div>
      </header>
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0">
        {renderContent()}
      </div>
    </main>
  )
}

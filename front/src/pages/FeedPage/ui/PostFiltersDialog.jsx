import { useCategories } from '@entities/Category'
import {
  Badge,
  Button,
  Calendar,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
  Separator
} from '@shared/ui'
import { format } from 'date-fns'
import { Calendar as CalendarIcon, X } from 'lucide-react'
import { useState } from 'react'

export const PostFiltersDialog = ({
  open,
  onOpenChange,
  currentFilters = {},
  onApplyFilters
}) => {
  const { data: categories = [], isLoading: categoriesLoading } = useCategories()

  // Парсим текущие фильтры при открытии диалога
  const parsedCategories = currentFilters.categories
    ? currentFilters.categories.split(',').map(Number)
    : []

  const [localFilters, setLocalFilters] = useState({
    categories: parsedCategories,
    dateFrom: currentFilters.dateFrom || '',
    dateTo: currentFilters.dateTo || ''
  })

  // Обновляем локальные фильтры при изменении currentFilters
  const updateLocalFilters = () => {
    const parsedCats = currentFilters.categories
      ? currentFilters.categories.split(',').map(Number)
      : []

    setLocalFilters({
      categories: parsedCats,
      dateFrom: currentFilters.dateFrom || '',
      dateTo: currentFilters.dateTo || ''
    })
  }

  const handleCategoryToggle = (categoryId) => {
    setLocalFilters(prev => {
      const categories = prev.categories.includes(categoryId)
        ? prev.categories.filter(id => id !== categoryId)
        : [...prev.categories, categoryId]
      return { ...prev, categories }
    })
  }

  const handleCategoryRemove = (categoryId) => {
    setLocalFilters(prev => ({
      ...prev,
      categories: prev.categories.filter(id => id !== categoryId)
    }))
  }

  const handleApply = () => {
    const filters = {}

    if (localFilters.categories.length > 0) {
      filters.categories = localFilters.categories.join(',')
    }

    if (localFilters.dateFrom) {
      filters.dateFrom = localFilters.dateFrom
    }

    if (localFilters.dateTo) {
      filters.dateTo = localFilters.dateTo
    }

    onApplyFilters(filters)
    onOpenChange(false)
  }

  const handleReset = () => {
    setLocalFilters({
      categories: [],
      dateFrom: '',
      dateTo: ''
    })
  }

  const handleCancel = () => {
    updateLocalFilters()
    onOpenChange(false)
  }

  const hasActiveFilters =
    localFilters.categories.length > 0 ||
    localFilters.dateFrom ||
    localFilters.dateTo

  const selectedCategories = categories.filter(cat =>
    localFilters.categories.includes(cat.id)
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-2xl">Filter Posts</DialogTitle>
          <DialogDescription>
            Refine your search by selecting categories and date range
          </DialogDescription>
        </DialogHeader>

        <Separator />

        <ScrollArea className="flex-1 px-6">
          <div className="space-y-6 py-6">
            {/* Categories Filter */}
            <div className="space-y-4">
              <div>
                <Label className="text-base font-semibold">Categories</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Select one or more categories to filter posts
                </p>
              </div>

              {/* Selected Categories Badges */}
              {selectedCategories.length > 0 && (
                <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-lg">
                  {selectedCategories.map(category => (
                    <Badge
                      key={category.id}
                      variant="secondary"
                      className="px-3 py-1.5 gap-2"
                    >
                      {category.title}
                      <button
                        type="button"
                        onClick={() => handleCategoryRemove(category.id)}
                        className="ml-1 hover:bg-background/20 rounded-full p-0.5 transition-colors"
                        aria-label={`Remove ${category.title}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}

              {/* Categories Grid */}
              {categoriesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-sm text-muted-foreground">Loading categories...</div>
                </div>
              ) : categories.length === 0 ? (
                <div className="flex items-center justify-center py-8 border-2 border-dashed rounded-lg">
                  <div className="text-sm text-muted-foreground">No categories available</div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {categories.map(category => {
                    const isSelected = localFilters.categories.includes(category.id)
                    return (
                      <div
                        key={category.id}
                        className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all cursor-pointer hover:bg-accent/50 ${
                          isSelected
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => handleCategoryToggle(category.id)}
                      >
                        <Checkbox
                          id={`category-${category.id}`}
                          checked={isSelected}
                          onCheckedChange={() => handleCategoryToggle(category.id)}
                          className="pointer-events-none"
                        />
                        <label
                          htmlFor={`category-${category.id}`}
                          className="text-sm font-medium leading-none cursor-pointer flex-1"
                        >
                          {category.title}
                        </label>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <Separator />

            {/* Date Range Filter */}
            <div className="space-y-4">
              <div>
                <Label className="text-base font-semibold flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  Date Range
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Filter posts by publication date
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* From Date Picker */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    From Date
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-start text-left font-normal ${
                          !localFilters.dateFrom && 'text-muted-foreground'
                        }`}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {localFilters.dateFrom ? (
                          format(new Date(localFilters.dateFrom), 'PPP')
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={localFilters.dateFrom ? new Date(localFilters.dateFrom) : undefined}
                        onSelect={(date) => {
                          setLocalFilters(prev => ({
                            ...prev,
                            dateFrom: date ? format(date, 'yyyy-MM-dd') : ''
                          }))
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {localFilters.dateFrom && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setLocalFilters(prev => ({ ...prev, dateFrom: '' }))}
                      className="w-full"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Clear from date
                    </Button>
                  )}
                </div>

                {/* To Date Picker */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    To Date
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-start text-left font-normal ${
                          !localFilters.dateTo && 'text-muted-foreground'
                        }`}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {localFilters.dateTo ? (
                          format(new Date(localFilters.dateTo), 'PPP')
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={localFilters.dateTo ? new Date(localFilters.dateTo) : undefined}
                        onSelect={(date) => {
                          setLocalFilters(prev => ({
                            ...prev,
                            dateTo: date ? format(date, 'yyyy-MM-dd') : ''
                          }))
                        }}
                        disabled={(date) => {
                          if (!localFilters.dateFrom) return false
                          return date < new Date(localFilters.dateFrom)
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {localFilters.dateTo && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setLocalFilters(prev => ({ ...prev, dateTo: '' }))}
                      className="w-full"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Clear to date
                    </Button>
                  )}
                </div>
              </div>

              {/* Date Preview */}
              {(localFilters.dateFrom || localFilters.dateTo) && (
                <div className="p-3 bg-muted/50 rounded-lg text-sm">
                  <span className="font-medium">Selected range: </span>
                  {localFilters.dateFrom && (
                    <span>
                      from <strong>{format(new Date(localFilters.dateFrom), 'PPP')}</strong>
                    </span>
                  )}
                  {localFilters.dateFrom && localFilters.dateTo && <span> </span>}
                  {localFilters.dateTo && (
                    <span>
                      to <strong>{format(new Date(localFilters.dateTo), 'PPP')}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Summary */}
            {hasActiveFilters && (
              <>
                <Separator />
                <div className="p-4 bg-primary/5 border-2 border-primary/20 rounded-lg">
                  <div className="text-sm font-semibold mb-2 text-primary">
                    Filter Summary
                  </div>
                  <ul className="text-sm space-y-1.5">
                    {localFilters.categories.length > 0 && (
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        <span>
                          <strong>{localFilters.categories.length}</strong> categor{localFilters.categories.length === 1 ? 'y' : 'ies'} selected
                        </span>
                      </li>
                    )}
                    {localFilters.dateFrom && (
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        <span>
                          From: <strong>{format(new Date(localFilters.dateFrom), 'PPP')}</strong>
                        </span>
                      </li>
                    )}
                    {localFilters.dateTo && (
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        <span>
                          To: <strong>{format(new Date(localFilters.dateTo), 'PPP')}</strong>
                        </span>
                      </li>
                    )}
                  </ul>
                </div>
              </>
            )}
          </div>
        </ScrollArea>

        <Separator />

        <DialogFooter className="px-6 py-4">
          <div className="flex items-center justify-between w-full gap-2">
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={!hasActiveFilters}
            >
              Reset Filters
            </Button>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <Button onClick={handleApply}>
                Apply Filters
                {hasActiveFilters && (
                  <Badge className="ml-2 bg-background/20 hover:bg-background/30">
                    {[
                      localFilters.categories.length > 0 && '1',
                      localFilters.dateFrom && '1',
                      localFilters.dateTo && '1'
                    ].filter(Boolean).length}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

# useDebounce Hook

React hook для debounce (отложенного выполнения) значений. Полезен для оптимизации производительности при работе с частыми обновлениями, такими как поиск, автосохранение, или валидация форм.

## Использование

```javascript
import { useDebounce } from '@shared/hooks'

function SearchComponent() {
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearchTerm = useDebounce(searchTerm, 500)

  useEffect(() => {
    if (debouncedSearchTerm) {
      // API вызов будет выполнен только через 500ms после окончания ввода
      fetchSearchResults(debouncedSearchTerm)
    }
  }, [debouncedSearchTerm])

  return (
    <input
      type="text"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  )
}
```

## API

### Параметры

- `value` (any) - Значение, которое нужно debounce
- `delay` (number, optional) - Задержка в миллисекундах. По умолчанию: `500`

### Возвращаемое значение

- (any) - Debounced значение, которое обновляется с задержкой

## Примеры использования

### Поиск с debounce

```javascript
const [query, setQuery] = useState('')
const debouncedQuery = useDebounce(query, 500)

const { data } = usePosts({ search: debouncedQuery })

return (
  <Input
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search..."
  />
)
```

### Автосохранение формы

```javascript
const [formData, setFormData] = useState({})
const debouncedFormData = useDebounce(formData, 1000)

useEffect(() => {
  // Автосохранение через 1 секунду после последнего изменения
  saveForm(debouncedFormData)
}, [debouncedFormData])
```

### Валидация в реальном времени

```javascript
const [email, setEmail] = useState('')
const debouncedEmail = useDebounce(email, 300)

useEffect(() => {
  if (debouncedEmail) {
    validateEmail(debouncedEmail)
  }
}, [debouncedEmail])
```

## Преимущества

✅ **Производительность** - Уменьшает количество вызовов API
✅ **UX** - Предотвращает лишние запросы при наборе текста
✅ **Простота** - Легко интегрируется в существующий код
✅ **Гибкость** - Настраиваемая задержка для разных случаев
✅ **Cleanup** - Автоматическая очистка таймеров

## Как это работает

1. Пользователь вводит текст
2. `searchTerm` обновляется мгновенно (UI responsive)
3. `debouncedSearchTerm` ждёт 500ms с последнего изменения
4. Если пользователь продолжает печатать, таймер сбрасывается
5. Когда пользователь останавливается на 500ms, значение обновляется
6. Запускается useEffect с API запросом

## Рекомендуемые задержки

- **Поиск**: 300-500ms
- **Автосохранение**: 1000-2000ms
- **Валидация**: 300-500ms
- **Resize/Scroll**: 100-200ms
- **Фильтры**: 300-500ms

## Отличия от throttle

- **Debounce**: Выполняется ПОСЛЕ того, как пользователь перестал действовать
- **Throttle**: Выполняется С ОПРЕДЕЛЁННОЙ ЧАСТОТОЙ во время действия

Используйте debounce для поиска, throttle для скролла.

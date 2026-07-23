# HTTP-методы в проекте Antigravity

Документ показывает, **где именно** в коде используются HTTP-методы
`GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Рядом с каждым местом в коде стоит
заметный комментарий вида:

```js
// === HTTP-метод: GET — что делает ===
```

---

## Как устроен обмен данными

- **Клиент → axios** (`src/services/tmdbApi.js`) обращается к собственному
  прокси `/api/tmdb/...`.
- **Прокси → fetch** (`api/tmdb/[...path].js`) — серверная функция на Vercel,
  которая ходит в реальный TMDB API и добавляет секретный ключ.
- **Supabase** (`@supabase/supabase-js`, PostgREST) сам выбирает HTTP-метод
  под капотом:
  - `.select()` → **GET**
  - `.insert()` → **POST**
  - `.update()` → **PATCH**
  - `.delete()` → **DELETE**
  - `supabase.auth.*` → **POST** на auth-эндпоинты.
- **PUT** указан явно через `fetch(url, { method: 'PUT' })`
  (`src/services/profileApi.js`) к REST-эндпоинту Supabase.

> Формы (`<form onSubmit>`) в `SignIn.jsx`, `SignUp.jsx`, `ForgotPassword.jsx`
> используют `e.preventDefault()` и не имеют атрибута `method=` — реальные
> запросы уходят через JS-функции, перечисленные ниже.

---

## Итоговая таблица (все 5 методов)

| Метод | Файл : строка | Что делает |
|-------|---------------|------------|
| **GET** | `src/services/tmdbApi.js:17` | Получить трендовые фильмы |
| **GET** | `src/services/tmdbApi.js:25` | Получить популярные фильмы |
| **GET** | `src/services/tmdbApi.js:31` | Фильмы с высшим рейтингом |
| **GET** | `src/services/tmdbApi.js:37` | Фильмы, идущие в прокате сейчас |
| **GET** | `src/services/tmdbApi.js:43` | Ближайшие премьеры |
| **GET** | `src/services/tmdbApi.js:50` | Детали одного фильма |
| **GET** | `src/services/tmdbApi.js:59` | Актёрский состав фильма |
| **GET** | `src/services/tmdbApi.js:65` | Видео/трейлеры фильма |
| **GET** | `src/services/tmdbApi.js:71` | Похожие фильмы |
| **GET** | `src/services/tmdbApi.js:79` | Рецензии на фильм |
| **GET** | `src/services/tmdbApi.js:88` | Подбор фильмов по фильтрам |
| **GET** | `src/services/tmdbApi.js:108` | Поиск фильмов по названию |
| **GET** | `src/services/tmdbApi.js:116` | Мульти-поиск |
| **GET** | `src/services/tmdbApi.js:124` | Список жанров |
| **GET** | `src/services/tmdbApi.js:131` | Данные о персоне |
| **GET** | `api/tmdb/[...path].js:16` | Прокси принимает только GET (иначе 405) |
| **GET** | `api/tmdb/[...path].js:43` | Прокси делает GET-запрос к TMDB API |
| **GET** | `src/stores/authStore.js:22` | Прочитать профиль пользователя (`.select()`) |
| **GET** | `src/pages/Admin.jsx:17` | Прочитать список всех пользователей (`.select()`) |
| **GET** | `src/pages/Admin.jsx:18` | Прочитать события просмотров (`.select()`) |
| **POST** | `src/services/tracking.js:14` | Создать запись о просмотре (`.insert()`) |
| **POST** | `src/stores/authStore.js:70` | Вход в аккаунт (`signInWithPassword`) |
| **POST** | `src/stores/authStore.js:93` | Регистрация пользователя (`signUp`) |
| **PATCH** | `src/services/profileApi.js:19` | Частичное обновление профиля (`.update()`) |
| **PATCH** | `src/pages/Settings.jsx:57` | Кнопка «Save Changes» → вызывает PATCH |
| **PUT** | `src/services/profileApi.js:32` | Полная замена строки профиля (`fetch` PUT) |
| **PUT** | `src/pages/Settings.jsx:69` | Кнопка «Overwrite full profile (PUT)» |
| **DELETE** | `src/services/profileApi.js:61` | Удаление истории просмотров (`.delete()`) |
| **DELETE** | `src/pages/Settings.jsx:87` | Кнопка «Delete Account» → вызывает DELETE |

> Номера строк указаны на момент внесения правок; если код сдвинется —
> ориентируйтесь на комментарии `// === HTTP-метод: ... ===`.

---

## Что было добавлено (раньше отсутствовало)

До правок в проекте были только **GET** и **POST**. Добавлены рабочие примеры
**PUT**, **PATCH**, **DELETE**:

### Новый файл: `src/services/profileApi.js`

Три функции, каждая безопасна (если Supabase не настроен или пользователь не
залогинен — просто ничего не делают, приложение продолжает работать):

| Функция | Метод | Что делает |
|---------|-------|------------|
| `patchProfile(userId, changes)` | **PATCH** | Меняет только переданные поля профиля (`display_name`) |
| `putProfile(userId, fullRow)` | **PUT** | Перезаписывает всю строку профиля целиком |
| `deleteWatchHistory(userId)` | **DELETE** | Удаляет все события просмотров пользователя |

### Куда подключены: `src/pages/Settings.jsx`, вкладка «Account»

- **«Save Changes»** → `patchProfile()` — **PATCH** (частичное обновление имени).
- **«Overwrite full profile (PUT)»** → `putProfile()` — **PUT** (полная замена
  записи). Кнопка добавлена рядом с «Save Changes», чтобы наглядно показать
  разницу между PATCH и PUT.
- **«Delete Account»** → `deleteWatchHistory()` — **DELETE** (удаление данных),
  после чего пользователь выходит из аккаунта (прежнее поведение сохранено).

### Разница PATCH и PUT (кратко для защиты)

- **PATCH** — «поправь только эти поля», остальное не трогает.
- **PUT** — «замени всю запись целиком» этим набором полей.

---

## Быстрая шпаргалка «показать пальцем»

| Метод | Где показать |
|-------|--------------|
| GET | `src/services/tmdbApi.js` — любой `tmdbApi.get(...)` |
| POST | `src/services/tracking.js` — `.insert(...)` |
| PATCH | `src/services/profileApi.js` — `patchProfile` (`.update()`) |
| PUT | `src/services/profileApi.js` — `putProfile` (`fetch method: 'PUT'`) |
| DELETE | `src/services/profileApi.js` — `deleteWatchHistory` (`.delete()`) |

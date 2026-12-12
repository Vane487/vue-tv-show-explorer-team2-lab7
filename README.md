# TV Show Explorer — Team 2

Командний SPA-застосунок для пошуку серіалів і перегляду їхніх деталей. Проєкт виконується в межах лабораторної роботи №7 з дисципліни «Інженерія клієнтських веб-систем».

## Технології

- Vue 3 + TypeScript + Vite;
- Vue Router і Pinia;
- PrimeVue;
- TVmaze API;
- Feature-Sliced Design;
- ESLint, Husky та GitHub Actions.

## Запуск

Потрібен Node.js `22.22` або новіший.

```bash
npm install
npm run dev
```

Після запуску відкрий адресу, яку покаже Vite — зазвичай `http://localhost:5173/`.

## Перевірка коду

```bash
npm run lint
npm run typecheck
npm run build
npm run check
```

`npm run check` запускається перед кожним комітом через Husky.

## Структура

- `app` — запуск застосунку, глобальні стилі, Router та провайдери;
- `pages` — сторінки маршрутизації;
- `widgets` — великі частини інтерфейсу, наприклад header;
- `features` — дії користувача: пошук, фільтри, watchlist, оцінки;
- `entities` — сутності предметної області, зокрема серіал;
- `shared` — спільні API, конфігурація й UI-компоненти.

## Робота в команді

Кожна задача виконується в окремій короткій гілці. Зміни потрапляють у `main` через pull request після review іншого учасника. Commit-повідомлення оформлюються за Conventional Commits, наприклад `feat: add show card`.

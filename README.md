# Твій хід — лабораторна №12

Окремий навчальний проєкт Чапалюка Д.О., ПП-22.

## Запуск
`npm ci` → `npm test` → `npm run build:site`.
Для локального перегляду: `python -m http.server 8080 --directory dist`.
Відкрити http://127.0.0.1:8080/ . ES modules потребують HTTP-сервера.

## Основні файли
- index.html — лендинг і калькулятор.
- js/calculator-core.mjs — чиста функція валідації та розрахунку.
- js/calculator.js — input/change/reset, доступні помилки, захист повторного submit.
- tests/calculator.test.cjs — Happy Path та Edge Cases.
- docs/Prompt_Log.md — технічне завдання для ШІ.

Код: https://github.com/dmyas-spec/tviy-hid-lab12
Живий Vercel-сайт ще не підтверджено. Ціни демонстраційні.

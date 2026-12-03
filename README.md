# TeamSpace — корпоративная социальная сеть

Учебный проект КПО, продолжающий вариант из лабораторной работы №3. Стек: TypeScript, Next.js, Node.js/Express, PostgreSQL, Prisma, Jest, Docker и GitHub Actions.

## Возможности прототипа (ЛР6)

- адаптивный интерфейс Next.js: лента, профиль и сообщества;
- создание публикации, лайки и вступление в сообщества;
- Express REST API;
- Swagger UI и спецификация OpenAPI 3.0.3;
- интеграционные тесты Jest + Supertest.

## Запуск

Требуются Node.js 24 LTS, npm и Git.

```bash
npm install
npm run dev
```

- интерфейс: http://localhost:3000
- API health: http://localhost:4000/api/health
- Swagger UI: http://localhost:4000/api/docs/
- OpenAPI JSON: http://localhost:4000/api/openapi.json

## Проверки

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

## Git и CI/CD (ЛР5)

Используются Conventional Commits, Husky + commitlint, GitHub Flow, Pull Request и защита `main`. Workflow `.github/workflows/ci.yml` запускает проверку сообщений коммитов, ESLint/Prettier/TypeScript, Jest с покрытием, production-сборку и сбор метрик качества.

Подробные инструкции — в `ОТЧЕТ_ЛР5.md` и этом README. Описание выбора функций, демонстрации через Swagger и ограничений прототипа — в `README_LR6.md` и Word-отчёте в `docs/`.

## Ограничения прототипа

Данные API демонстрационные и находятся в памяти процесса. Авторизация, постоянное хранение через PostgreSQL/Prisma, WebSocket, личные сообщения, уведомления и LDAP относятся к последующим этапам проекта.

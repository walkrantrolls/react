# React projects

A collection of React projects and experiments. Each project has its own implementation, tests, and notes; the shared playground provides project navigation and the live portfolio.

## Projects

- [Todo List](./projects/todo-list/) — task creation and deletion with plain-text rendering.
- [Tabs](./projects/tabs/) — the supplied HTML/CSS/JavaScript tabs component challenge.
- [Contact Form](./projects/contact-form/) — a labeled form that submits JSON to the GreatFrontEnd endpoint.
- [Hacker New Jobs Board](./projects/hacker-news-jobs/) — paginated job postings from the Hacker News API.
- [Accordion](./projects/accordion/) — independently expandable content sections.

## Live playground

[Open the React playground](https://walkrantrolls.github.io/react/)

The sidebar switches between the Todo List, Tabs, Contact Form, Hacker New Jobs Board, and Accordion projects.

## Run locally

The playground owns the Vite app and dependency setup:

```sh
cd playground
npm install
npm run dev
```

Run the project and integration tests, then build the site:

```sh
npm test
npm run build
```

## Repository layout

```text
react/
├── .github/workflows/deploy-react-playground.yml
├── playground/                 # Shared navigation shell and Pages build
│   ├── src/
│   ├── index.html
│   ├── tabs-demo.html
│   ├── contact-form-demo.html
│   ├── jobs-demo.html
│   ├── accordion-demo.html
│   ├── package.json
│   └── vite.config.js
└── projects/
    ├── todo-list/              # Todo List project
    ├── tabs/                   # Tabs component project
    ├── contact-form/            # Contact Form project
    ├── hacker-news-jobs/       # Hacker New Jobs Board project
    └── accordion/               # Accordion component project
```

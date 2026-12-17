# WithYou 🌸

**A connected pregnancy-care experience for expectant mothers, midwives, and healthcare teams.**

WithYou is a web application designed to support pregnancy follow-up from two complementary perspectives: expectant mothers can access pregnancy information and keep track of their journey, while healthcare professionals can organize patient follow-up, consultations, and clinical records in a dedicated workspace.

The project brings together pregnancy guidance, appointment planning, patient records, notifications, and AI-assisted information tools in one interface.

> **Important:** WithYou is a software project and its educational content or AI-generated output is not a substitute for professional medical advice, diagnosis, or emergency care. Clinical decisions must remain with qualified healthcare professionals.

---

## ✨ What WithYou includes

### For expectant mothers

- **Personal pregnancy dashboard** — a central space for pregnancy-related information and progress.
- **Pregnancy timeline and calendar** — follow pregnancy milestones and manage upcoming appointments.
- **Appointments and notifications** — view scheduled care and in-app updates.
- **Pregnancy health guide** — educational content covering tests, symptoms, appointment preparation, special conditions, daily advice, healthcare structures, breastfeeding, and postpartum topics.
- **Personalized tips** — daily and pregnancy-contextual guidance.
- **Pregnancy chatbot** — an AI-assisted conversational interface for pregnancy-related questions.
- **Multilingual interface** — English, French, and Arabic content through the app's locale system.

### For midwives and healthcare staff

- **Staff workspace** — a separate area for healthcare professionals.
- **Patient management** — browse patient lists and open individual patient profiles.
- **Consultation follow-up** — consultation workflows, history, and visit documentation.
- **Clinical records and protocol tools** — structured patient files, gestational-week views, checklists, and protocol-related workflows.
- **Alerts and notifications** — dedicated alert and notification interfaces for follow-up.
- **Role-specific access** — separate patient and staff authentication flows, with protected staff pages.

### AI-assisted tools

The codebase includes integrations for:

- Pregnancy question-and-answer chat (`pregnancy-chat`).
- Daily pregnancy tips (`daily-tip`).
- Personalized tips (`personalized-tips`).
- Clinical-file summaries (`summarize-fiche`).
- Psychological consultation summaries (`summarize-psych`).

These features call Supabase Edge Functions. Their availability depends on the corresponding backend functions being deployed and configured.

---

## 🖼️ Preview

The repository includes a visual mockup and supporting landing-page imagery:

![WithYou application mockup](src/assets/app-mockup.jpg)

*Repository visual asset; replace or supplement this image with current in-app screenshots when publishing a release.*

---

## 🧰 Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Routing | React Router |
| UI | Tailwind CSS, shadcn/ui, Radix UI, Lucide React |
| Animation | Framer Motion |
| Forms and validation | React Hook Form, Zod |
| Data fetching/state utilities | TanStack Query, React Context |
| Charts | Recharts |
| Authentication and database | Firebase Authentication, Cloud Firestore |
| Backend services | Supabase client and Supabase Edge Functions |
| Testing | Vitest, Testing Library, Playwright configuration |
| Package managers | npm or Bun |

The repository currently contains both Firebase and Supabase integrations: Firebase is used for authentication and Firestore access, while Supabase is used by selected serverless-function workflows. Configure both services as required by the features you intend to run.

---

## 🚀 Getting started

### Prerequisites

- Node.js (a current LTS release is recommended)
- npm (included with Node.js) or Bun
- Access to the Firebase project used by the application, or your own Firebase project
- A Supabase project for features that invoke Supabase Edge Functions

### 1. Clone the repository

```bash
git clone https://github.com/HP69-pablo/welcome-page-whimsy.git
cd welcome-page-whimsy
```

### 2. Install dependencies

With npm:

```bash
npm install
```

Or with Bun:

```bash
bun install
```

### 3. Configure environment variables

Create a `.env` file in the project root. The Supabase client expects the following Vite variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

The repository also contains server-side Supabase variable fallbacks:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

`SUPABASE_PROJECT_ID` and `VITE_SUPABASE_PROJECT_ID` may also be used by the surrounding development/deployment setup.

Firebase configuration is currently initialized in `src/lib/firebase.ts`. Before deploying your own instance, review that file and connect it to the Firebase project you control. Enable the Firebase Authentication providers used by the app and configure Firestore according to your security rules.

> Never commit private service-role keys, service-account credentials, or other secrets. Keep `.env` out of version control and use your hosting provider's environment-variable settings for deployments. Client-side Firebase configuration and Supabase publishable keys are not substitutes for backend security rules.

### 4. Start the development server

```bash
npm run dev
```

Vite will print the local development URL in the terminal (typically `http://localhost:5173`).

### 5. Create a production build

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## 📜 Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production application |
| `npm run build:dev` | Build using Vite's development mode |
| `npm run preview` | Preview the generated production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run the Vitest test suite once |
| `npm run test:watch` | Run Vitest in watch mode |

---

## 🗂️ Project structure

```text
src/
├── components/          # Shared UI and feature components
│   ├── admin/           # Healthcare staff workspace components
│   ├── guide/           # Pregnancy health-guide components
│   ├── protocol/        # Clinical protocol and consultation components
│   └── ui/              # Reusable UI primitives
├── contexts/            # Authentication, staff, and application contexts
├── hooks/               # Reusable React hooks
├── integrations/        # External service integrations (including Supabase)
├── lib/                 # Services, domain logic, types, and utilities
├── pages/               # Patient, staff, and guide pages
│   ├── admin/           # Staff and administration pages
│   └── guide/           # Pregnancy education pages
├── test/                # Test setup and examples
└── assets/              # Images and other frontend assets

public/                  # Static files and service worker assets
```

---

## 🔐 Authentication and access

WithYou has distinct authentication contexts for patients and healthcare staff. The application uses Firebase Authentication, and route guards in `src/App.tsx` protect profile-completion, patient, and staff workflows.

The staff area includes role-aware staff data and dedicated administration routes. Review the Firestore security rules and backend authorization before using real patient information or deploying the application in a clinical environment.

---

## 🌍 Languages

The application includes English, French, and Arabic translations/content through its locale and application-context system. Translation coverage may vary between individual screens and features.

---

## 🧪 Testing and quality checks

Run the available checks before submitting changes:

```bash
npm run lint
npm run test
npm run build
```

Playwright configuration is present in the repository. Add or maintain end-to-end tests for the critical patient and staff journeys as the application evolves.

---

## 🛣️ Development roadmap

Potential next steps for the project include:

- Expand automated tests for registration, onboarding, appointments, and staff workflows.
- Add end-to-end coverage for patient-to-midwife follow-up journeys.
- Review accessibility, responsive behavior, and translation completeness across all pages.
- Strengthen security review of Firestore rules, Supabase functions, and role-based permissions.
- Add clear deployment documentation and environment-specific configuration examples.
- Replace the current repository mockup with up-to-date product screenshots.

This roadmap describes possible improvements, not a claim that these items are already implemented.

---

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/your-feature`.
3. Make your changes and run the quality checks.
4. Commit your work with a clear message.
5. Open a pull request describing the change and how it was tested.

For substantial changes, consider opening an issue first to discuss the proposed approach.

---

## 📄 License

No license file was present in the repository when this README was prepared. Unless a license is added, the project should not be assumed to be open source or available for redistribution. Add a `LICENSE` file to specify the terms under which others may use, modify, and distribute the code.

---

<p align="center">
  Made with care for mothers, babies, and the people who care for them. 🌸
</p>
****

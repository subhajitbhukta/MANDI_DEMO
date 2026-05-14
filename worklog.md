---
Task ID: 1
Agent: Main Agent
Task: Add English/Hindi/Bengali language selector to Mahalakshmi Onion Commission ERP

Work Log:
- Added `language` and `setLanguage` state to Zustand store (`erp-store.js`)
- Created i18n directory at `/src/lib/i18n/`
- Created translation JSON files: `en.json`, `hi.json`, `bn.json` covering app title, nav labels, topbar strings, and common phrases
- Created lightweight `useTranslation` hook with `languageOptions` metadata (code, label, nativeLabel, flag)
- Updated `app-shell.jsx`:
  - Added imports for `Globe`, `Check` icons from lucide-react
  - Added import for `useTranslation` and `languageOptions`
  - Changed nav items from hardcoded `label` to `labelKey` translation keys
  - Changed `pageLabels` to `pageLabelKeys` using translation key paths
  - Updated `SidebarContent` to use `t()` for all nav labels, app title, and master data section
  - Added language selector dropdown in TopBar (Globe icon + current language name)
  - Updated TopBar to use `t()` for search placeholder, button labels, aria labels, and dropdown items
  - Updated `PageLoader` and `LoginPageSkeleton` to use `t()` for loading/initializing text
  - Updated `PlaceholderPage` to use `t()` for label and "under development" text
- Build verified successfully with `next build`

Stage Summary:
- Language selector with 3 options (English/Hindi/Bengali) is now in the TopBar
- All sidebar navigation labels, topbar buttons, search placeholder, and dropdown menu items are translated
- Switching language via the dropdown instantly updates all translated strings
- Translation infrastructure is lightweight (custom hook, JSON files) — no next-intl dependency used
- Deeper component strings (challan, expenses, stock pages) still have inline Hindi and can be migrated to the translation system later

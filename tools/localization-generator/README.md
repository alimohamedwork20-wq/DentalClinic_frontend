# Page Localization Generator

This tool scans each folder under `src/pages`, extracts UI strings from JSX/TS/JS, follows imports into shared application components and `src/lib/labels`, translates each unique string into Arabic and English, and writes ABP-compatible JSON files.

## Requirements

- Node.js 20 or newer
- Install frontend dependencies first: `npm install`
- An OpenAI API key for automatic translation. ChatGPT subscriptions and API billing are separate.

## Run on Windows PowerShell

From the frontend project root:

```powershell
$env:OPENAI_API_KEY="YOUR_OPENAI_API_KEY"
npm run localization:generate
```

Optional model override:

```powershell
$env:OPENAI_MODEL="gpt-4o-mini"
npm run localization:generate
```

To test extraction without calling a translation API:

```powershell
npm run localization:extract
```

Extract-only mode writes the original text into both cultures; it is for checking extraction, not for production translations.

## Output

```text
localization-output/
  PageAppointments/
    ar.json
    en.json
  PageDoctors/
    ar.json
    en.json
  PagePatients/
    ar.json
    en.json
  ...
```

Each file uses the ABP JSON localization shape:

```json
{
  "culture": "en",
  "texts": {
    "إضافة طبيب": "Add doctor"
  }
}
```

The original UI phrase is intentionally used as the localization key. This matches the current frontend `localize(key)` implementation, which looks up the exact key in ABP's `resource.texts`. Existing calls such as `localize("إدارة الأدوار")` can therefore use the generated dictionary without renaming their keys. Plain JSX text that is not passed through `localize` still needs to be wired to localization in the UI; this generator does not rewrite application source files.

## What is scanned

- JSX visible text
- Common visible attributes (`title`, `placeholder`, `aria-label`, `alt`, etc.)
- Common UI object properties (`label`, `description`, `message`, etc.)
- Strings passed to `localize`, toast notifications, alerts, confirmations, and `Error`
- Imported shared components under `src/components` (excluding generic `src/components/ui`)
- `src/lib/labels`

The tool deduplicates identical strings within each page resource and translates unique strings only once across the whole run.

## Notes

- Review generated translations before copying them into the backend.
- Runtime values from the database/API are not extracted because they are not static source strings.
- Strings assembled dynamically from variables may need a dedicated localization key.
- Output is generated under `localization-output/` and is not committed.

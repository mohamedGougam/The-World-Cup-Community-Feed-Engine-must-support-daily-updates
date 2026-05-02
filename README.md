# Kawn National Team Community Feed Engine

Web MVP that generates **daily, country-matched national team fan posts** as drafts, lets admins **approve / edit / reject / publish**, and exposes **JSON APIs** for a Flutter client. Built for **World Cup 2026** and **always-on** national team coverage.

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS v4
- API routes under `src/app/api`
- Local JSON persistence in `/data` (ignored by git except `.gitkeep`)
- Daily cron via `node-cron` in `src/instrumentation.ts` (server local time)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you are redirected to **Dashboard**.

## Folder structure

- `src/app` — UI pages: dashboard, groups, drafts, settings
- `src/app/api` — REST-style handlers for groups, drafts, settings
- `src/lib` — types, JSON store, seed data, mock news, daily job, scheduler hooks
- `src/services/kawnPublisher.ts` — Kawn payload + guarded HTTP publish
- `data/` — runtime JSON (`groups.json`, `drafts.json`, `settings.json`, `jobMeta.json`)

## Seeded country groups

The product brief lists **44** nations by name; the app ships **48** groups by adding four **standby** expansion slots (**Austria, Czech Republic, Romania, Norway**) so you can rename/remove them when FIFA confirms the final field. All groups include:

`countryName`, `countryCode`, `groupName` (`"[Country] National Team Fans"`), `kawnGroupId` (placeholder), `feedEnabled`, `priorityLevel`, `status`.

## APIs (Flutter-friendly)

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/groups` | List groups |
| `POST` | `/api/groups` | Create group |
| `PATCH` | `/api/groups/[id]` | Update group (UI) |
| `GET` | `/api/drafts` | List drafts |
| `POST` | `/api/drafts/generate-daily` | Run the daily generator (mock news) |
| `PATCH` | `/api/drafts/[id]` | Update draft fields / status |
| `POST` | `/api/drafts/[id]/publish` | Publish (see Kawn env below) |
| `GET` | `/api/settings` | Settings + job meta |
| `PATCH` | `/api/settings` | Update settings |

## Daily automation

- **Normal days:** 1–2 posts per eligible country (`maxPostsPerDay` caps volume).
- **Match day:** enable in **Settings** for 3–6 posts per country (still capped by `maxPostsPerDay`).
- **Scheduler:** on server start, a cron fires at `dailyScheduleTime` (`HH:mm`, server clock). After changing the time in Settings, **restart `npm run dev`** so the new schedule is picked up (MVP limitation).
- **Manual run:** Dashboard → **Run daily generator**.

Eligible groups: `feedEnabled === true` and `status !== "eliminated"`.

## Kawn publishing

`publishToKawn` builds:

```json
{
  "groupId": "kawn-group-id",
  "title": "post title",
  "body": "post body",
  "sourceName": "source name",
  "sourceUrl": "source url",
  "tags": ["National Team", "Football", "Country Fans"]
}
```

If **Campaign mode** is **World Cup Mode**, the tag **`World Cup 2026`** is added.

**No real HTTP call** is made unless **both** `KAWN_API_BASE_URL` and `KAWN_ADMIN_TOKEN` are set (see `.env.example`). The UI fields for Kawn URL/token are placeholders for MVP documentation.

## Mock news

MVP uses static items (France squad, Brazil training, England injury, etc.) plus generic rotational items for other countries. Replace `src/lib/mockNews.ts` and the fetch step in `src/lib/job.ts` when wiring real news/sports APIs.

## Campaign modes

Configured in **Settings**:

1. **Always-On Mode** (default)  
2. **World Cup Mode** (adds `World Cup 2026` tag on publish)  
3. **Post World Cup Mode**

## License

Private / internal — adjust as needed.

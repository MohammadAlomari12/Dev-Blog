# Dev Blog frontend

The frontend requests posts, authors, and categories from the backend. Set the
server-only backend URL in `.env.local`:

```env
BACKEND_API_BASE_URL=http://127.0.0.1:8000
```

`.env.example` contains the local development setting. The posts page forwards
`page`, `page_size`, `q`, `category`, and `author_id` to the backend. The backend
must apply the page and filters before returning records; the frontend rejects
responses containing more posts than the requested page size. Search, category,
and author filters are currently marked as pending backend support. The
frontend sends the filter values but never filters a page of records locally;
it reports an error if returned posts do not match. Pagination totals and page
counts are displayed when the API includes them.

## Run

Run the app and checks from `my-app/`:

```bash
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

The API base URL is read only by Next.js server routes and is not exposed to the
browser. No backend URL or sample records are embedded in page components.

The application includes login, signup, and an author dashboard. Authentication,
post creation permissions, and account moderation are handled by the backend;
the frontend forwards the backend's HttpOnly access token cookie.

## Docker

Build the image from `my-app/` with `docker build -t dev-blog .`. The image
listens on port 6001. Set `BACKEND_API_BASE_URL` when running the container to
an address reachable from the container; the local `.env.local` file is not
included in the image.

## Backend contract

The frontend consumes the API's `posts` array and validates each post; authors
and categories are loaded from their backend resources. Creating a post sends
the chosen Picsum cover image URL, or generates a random Picsum URL when none is
provided. The backend should return that URL as `cover_image` or `coverImage`.
Pagination totals and page counts are optional. If they are absent, the UI
shows the current page and infers whether another page may exist from the number
of records returned. The backend is responsible for returning no more than the
requested page size.

## Frontend structure

- `app/features/posts/` contains post listing/detail components, URL-aware
  pagination and filter state, API services, and response normalization.
- `app/features/authors/` contains author retrieval, validation, and team UI.
- `app/features/auth/` contains authentication and account management services.
- `app/api/` contains Next.js proxy routes; `app/lib/backend-api.ts` owns
  server-side backend URL configuration and transport.
- `app/shared/` contains reusable navigation, pagination, controls, feedback
  UI, and shared styles.
- Component-specific styling lives in colocated CSS Modules; only resets,
  global typography, focus treatment, and design tokens live in `globals.css`.
- `app/shared/navigation-config.ts` is the single source for header and footer
  navigation. Update its list to expose an existing route; role/visibility
  settings only hide links and do not replace route authorization.

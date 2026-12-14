# FASTAPI

## Backend layout

```text
app/
  api/routes/
    authors.py                    Author endpoints
    categories.py                 Category endpoints
    posts.py                      Post endpoints and request validation
  config.py                       Environment-backed application settings
  controllers/
    authors_controller.py         Author response handling
    categories_controller.py      Category response handling
    posts_controller.py           Post status codes and response handling
  data/
    json_file.py                  Safe JSON reads and atomic, locked updates
    json_stream.py                Incremental JSON array parsing for pagination
    content_repository.py         Content data validation and persistence
  exceptions.py                   Application and storage errors
  main.py                         FastAPI app construction and error handling
  schemas.py                      Pydantic request, response, and stored-data models
  services/
    authors_service.py            Author operations
    categories_service.py         Category operations
    posts_service.py              Post business logic
  __main__.py                     Local server startup
main.py                            ASGI compatibility import (main:app)
data.json                          Existing content data source
```

## Run the backend

Install the requirements and prepare the environment:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
set -a
. ./.env
set +a
python -m app
```

The application listens on `APP_HOST` and `APP_PORT` (defaults: `127.0.0.1`
and `8000`). It reads the JSON file at `APP_DATA_FILE`; by default this is
`data.json` in the project root. `.env.example` lists supported variables.
The app reads environment variables rather than loading `.env` itself, so
export the values in your shell as above or configure them in your deployment.

The existing ASGI entry point remains available as `uvicorn main:app`. To use
the application package directly, use `uvicorn app.main:app`.

## Where to make changes

- **Add or change a post endpoint:** update `app/api/routes/posts.py`, its
  controller in `app/controllers/posts_controller.py`, and its operation in
  `app/services/posts_service.py`. Authors and categories have equivalent
  route, controller, and service files in their respective modules.
- **Change application behavior:** implement it in the matching file under
  `app/services/`.
- **Change JSON persistence or stored-data validation:** use
  `app/data/content_repository.py`. All low-level JSON reading, writing,
  atomic replacement, and in-process locking belongs in `app/data/json_file.py`.
- **Change request, response, or stored-data validation:** update the Pydantic
  models in `app/schemas.py`.
- **Change settings or error responses:** use `app/config.py` and
  `app/main.py` / `app/exceptions.py`, respectively.
- **Change the data source path:** set `APP_DATA_FILE`; do not hard-code paths
  in routes or services.

The JSON repository validates the content structure before using it. The
`Category` list in `data.json` is authoritative for both `GET /categories` and
post creation. When editing the category list, keep every stored post's category
in that list. Missing, unreadable, malformed, or unexpected data produces a
generic HTTP 500 response; the application logs the underlying storage issue
without returning file paths or implementation details to clients. Writes use a
temporary file and atomic replacement to avoid partially written JSON,
preserving the existing file's permission bits. Updates are serialized within
the running process; JSON storage is intended for a single application process,
not concurrent multi-worker writes. The repository boundary keeps routes and
controllers independent of the current JSON implementation.

## Existing API

- `GET /` — welcome message
- `GET /posts?page=1&limit=10` — a page of posts and pagination metadata
- `GET /posts/{post_id}` — one post
- `POST /posts` — create a post
- `GET /authors` — authors
- `GET /categories` — categories

The posts list response keeps the `posts` array and includes:

```json
{
  "posts": [],
  "total": 21,
  "page": 1,
  "page_size": 10,
  "total_pages": 3
}
```

`page` starts at 1. `limit` defaults to 10 and accepts values from 1 to 100.
The previous `page_size` query parameter remains as a deprecated alias for
`limit`; provide one or the other, not both. Pages beyond the final page return
an empty `posts` array with the same metadata rules. The JSON reader scans and
validates records incrementally, retaining only the requested page in memory
while counting all records for `total` and `total_pages`.

`GET /posts` also supports these combinable filters, applied before pagination:

- `q`: case-insensitive substring search in the title or body. Leading and
  trailing whitespace is removed.
- `category`: exact, case-sensitive category name.
- `author_id`: positive integer author ID.

Blank `q` or `category` values and invalid author IDs return HTTP 422. Unknown
non-blank categories and positive author IDs return an empty page. `total` and
`total_pages` count matching posts. For example:

```text
GET /posts?q=react&category=React&author_id=2&page=1&limit=10
```

Incoming post bodies are validated by `PostCreate`, then the service checks the
category against the current JSON catalog. Keep validation in the schemas,
business rules in the matching service, and translate expected application
errors to HTTP responses in the matching controller.

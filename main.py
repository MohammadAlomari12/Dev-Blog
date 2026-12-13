import json
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Query

from app.schemas import PostCreate, PostRead


with open("data.json","r", encoding="utf-8") as file:
    data = json.load(file)

app = FastAPI()

posts: list[PostRead] = [
    PostRead.model_validate(post) for post in data["posts"]
]

authors = data["Author"]
authors_by_id = {author["id"]: author for author in authors}

if data["Category"] and isinstance(data["Category"][0], list):
    categories = data["Category"][0]
else:
    categories = data["Category"]


@app.get("/")
def welcome():
    return {"message": "hello world"}


def add_author_name(post: PostRead) -> dict:
    post_data = post.model_dump(mode="json")
    post_data.pop("author_name", None)
    author = authors_by_id.get(post.author_id)
    post_data["authorName"] = author["name"] if author else None
    return post_data


@app.get("/posts/{post_id}")
def get_post(post_id: int):
    post = next((post for post in posts if post.id == post_id), None)
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found")
    return add_author_name(post)


@app.get("/posts")
def list_posts(
    q: str | None = None,
    category: str | None = None,
    author_id: int | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100)
):
    return {"posts": [add_author_name(post) for post in posts]}


@app.post("/posts", response_model=PostRead, status_code=201)
def create_post(post: PostCreate) -> PostRead:
    author = authors_by_id.get(post.author_id)
    created_post = PostRead(
        **post.model_dump(),
        id=max((existing_post.id for existing_post in posts), default=0) + 1,
        created_at=datetime.now(timezone.utc),
        author_name=author["name"] if author else None,
    )
    saved_post = {
        "id": created_post.id,
        "title": created_post.title,
        "body": created_post.body,
        "category": created_post.category,
        "authorId": created_post.author_id,
        "coverImage": created_post.cover_image,
        "createdAt": created_post.created_at.isoformat(),
    }
    

    data["posts"].append(saved_post)

    with open("data.json", "w", encoding="utf-8") as file:
        json.dump(data, file, indent=2)

    posts.append(created_post)

    return created_post


@app.get("/authors")
def get_authors():
    return authors


@app.get("/categories")
def get_categories():
    return categories
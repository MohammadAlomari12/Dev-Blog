"""
Example Usage Patterns for SQLAlchemy 2.0 ORM Models

This file demonstrates how to use the implemented database models,
engine, and session in your FastAPI application.

Do NOT run this file directly - it's for reference only.
"""

from datetime import datetime
from fastapi import Depends
from sqlalchemy.orm import Session

from app.infrastructure.database.session import SessionLocal, get_db
from app.infrastructure.database.models import Author, Post, Category


# ============================================================================
# 1. FASTAPI INTEGRATION - Using get_db Dependency
# ============================================================================

"""
@app.get("/posts/")
def get_all_posts(db: Session = Depends(get_db)):
    posts = db.query(Post).all()
    return posts

@app.get("/posts/{post_id}")
def get_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post

@app.post("/posts/")
def create_post(title: str, body: str, author_id: int, db: Session = Depends(get_db)):
    post = Post(title=title, body=body, author_id=author_id)
    db.add(post)
    db.commit()
    db.refresh(post)  # Reload from database to get auto-generated ID
    return post
"""


# ============================================================================
# 2. CREATING RECORDS
# ============================================================================

def create_author_example():
    """Example: Create a new author"""
    db = SessionLocal()
    try:
        # Create author object
        author = Author(
            name="Emily Johnson",
            role="Frontend developer"
        )
        
        # Add to session and flush to get auto-generated ID
        db.add(author)
        db.flush()  # Get the ID without committing
        
        print(f"Author created with ID: {author.id}")
        
        # Commit changes to database
        db.commit()
    except Exception as e:
        db.rollback()
        raise
    finally:
        db.close()


def create_post_with_category_example():
    """Example: Create a post with categories"""
    db = SessionLocal()
    try:
        # Find or create author
        author = db.query(Author).filter(Author.name == "Emily Johnson").first()
        if not author:
            author = Author(name="Emily Johnson", role="Frontend developer")
            db.add(author)
            db.flush()
        
        # Find or create categories
        css_category = db.query(Category).filter(Category.name == "CSS").first()
        if not css_category:
            css_category = Category(name="CSS")
            db.add(css_category)
            db.flush()
        
        react_category = db.query(Category).filter(Category.name == "React").first()
        if not react_category:
            react_category = Category(name="React")
            db.add(react_category)
            db.flush()
        
        # Create post
        post = Post(
            title="Why I switched to CSS Grid",
            body="For years I built every layout with flexbox...",
            author_id=author.id,
            cover_image="https://example.com/image.jpg",
            created_at=datetime.utcnow()
        )
        
        # Add categories to post (many-to-many)
        post.categories.append(css_category)
        post.categories.append(react_category)
        
        db.add(post)
        db.commit()
        
        print(f"Post created with ID: {post.id}")
        print(f"Categories: {[c.name for c in post.categories]}")
        
    except Exception as e:
        db.rollback()
        raise
    finally:
        db.close()


# ============================================================================
# 3. QUERYING RECORDS
# ============================================================================

def query_post_with_relationships_example():
    """Example: Query post and access related data"""
    db = SessionLocal()
    try:
        # Get post
        post = db.query(Post).filter(Post.id == 1).first()
        
        if post:
            # Access related author (automatically loaded via relationship)
            print(f"Post: {post.title}")
            print(f"Author: {post.author.name}")
            print(f"Author Role: {post.author.role}")
            
            # Access related categories (many-to-many)
            print(f"Categories: {[c.name for c in post.categories]}")
            
            # Access timestamps
            print(f"Created: {post.created_at}")
        
    finally:
        db.close()


def query_author_with_posts_example():
    """Example: Query author and access their posts"""
    db = SessionLocal()
    try:
        # Get author
        author = db.query(Author).filter(Author.name == "Emily Johnson").first()
        
        if author:
            print(f"Author: {author.name}")
            print(f"Role: {author.role}")
            
            # Access related posts (via back_populates)
            print(f"Number of posts: {len(author.posts)}")
            for post in author.posts:
                print(f"  - {post.title}")
        
    finally:
        db.close()


def query_category_with_posts_example():
    """Example: Query category and get all posts"""
    db = SessionLocal()
    try:
        # Get category
        category = db.query(Category).filter(Category.name == "React").first()
        
        if category:
            print(f"Category: {category.name}")
            print(f"Number of posts: {len(category.posts)}")
            
            for post in category.posts:
                print(f"  - {post.title} by {post.author.name}")
        
    finally:
        db.close()


def query_posts_by_date_example():
    """Example: Query posts created after a specific date"""
    db = SessionLocal()
    try:
        cutoff_date = datetime(2026, 12, 10)
        
        posts = db.query(Post).filter(
            Post.created_at > cutoff_date
        ).order_by(Post.created_at.desc()).all()
        
        print(f"Posts created after {cutoff_date.date()}:")
        for post in posts:
            print(f"  - {post.title} ({post.created_at.date()})")
        
    finally:
        db.close()


# ============================================================================
# 4. UPDATING RECORDS
# ============================================================================

def update_post_example():
    """Example: Update a post"""
    db = SessionLocal()
    try:
        # Get post
        post = db.query(Post).filter(Post.id == 1).first()
        
        if post:
            # Update fields
            post.title = "Updated title"
            post.body = "Updated body content"
            
            # Flush changes (not committed yet)
            db.flush()
            
            # Commit to database
            db.commit()
            
            print(f"Post updated: {post.title}")
        
    except Exception as e:
        db.rollback()
        raise
    finally:
        db.close()


def add_category_to_post_example():
    """Example: Add a category to an existing post"""
    db = SessionLocal()
    try:
        # Get post and category
        post = db.query(Post).filter(Post.id == 1).first()
        category = db.query(Category).filter(Category.name == "Performance").first()
        
        if post and category:
            # Add category to post's categories list
            if category not in post.categories:
                post.categories.append(category)
                db.commit()
                print(f"Category {category.name} added to post")
        
    except Exception as e:
        db.rollback()
        raise
    finally:
        db.close()


# ============================================================================
# 5. DELETING RECORDS
# ============================================================================

def delete_post_example():
    """Example: Delete a post"""
    db = SessionLocal()
    try:
        # Get post
        post = db.query(Post).filter(Post.id == 1).first()
        
        if post:
            # Delete cascades to post_categories entries automatically
            db.delete(post)
            db.commit()
            print("Post deleted (post_categories entries also removed)")
        
    except Exception as e:
        db.rollback()
        raise
    finally:
        db.close()


def delete_author_example():
    """Example: Delete an author (cascades to their posts)"""
    db = SessionLocal()
    try:
        # Get author
        author = db.query(Author).filter(Author.id == 1).first()
        
        if author:
            # Delete cascades to all their posts due to cascade="all, delete-orphan"
            db.delete(author)
            db.commit()
            print("Author deleted (all their posts also removed)")
        
    except Exception as e:
        db.rollback()
        raise
    finally:
        db.close()


# ============================================================================
# 6. ADVANCED QUERIES
# ============================================================================

def count_posts_by_author_example():
    """Example: Count posts per author"""
    from sqlalchemy import func
    
    db = SessionLocal()
    try:
        results = db.query(
            Author.name,
            func.count(Post.id).label('post_count')
        ).join(Post).group_by(Author.id).all()
        
        for name, count in results:
            print(f"{name}: {count} posts")
        
    finally:
        db.close()


def find_posts_by_multiple_categories_example():
    """Example: Find posts with specific categories"""
    db = SessionLocal()
    try:
        # Posts that are tagged with both CSS and React
        posts = db.query(Post).join(Post.categories).filter(
            Category.name.in_(["CSS", "React"])
        ).distinct().all()
        
        for post in posts:
            categories = [c.name for c in post.categories]
            print(f"{post.title}: {categories}")
        
    finally:
        db.close()


# ============================================================================
# 7. TRANSACTION MANAGEMENT
# ============================================================================

def transaction_example():
    """Example: Manual transaction management"""
    db = SessionLocal()
    try:
        # Create author
        author = Author(name="John Doe", role="Backend developer")
        db.add(author)
        db.flush()  # Get the ID but don't commit yet
        
        # Create multiple posts
        post1 = Post(
            title="Post 1",
            body="Content 1",
            author_id=author.id
        )
        post2 = Post(
            title="Post 2",
            body="Content 2",
            author_id=author.id
        )
        
        db.add(post1)
        db.add(post2)
        
        # All or nothing - commit both or rollback both
        db.commit()
        print("Transaction committed successfully")
        
    except Exception as e:
        db.rollback()  # Undo all changes
        print(f"Transaction rolled back: {e}")
        raise
    finally:
        db.close()


# ============================================================================
# USAGE IN REPOSITORY PATTERN
# ============================================================================

class PostRepository:
    """Example repository using SessionLocal"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def create(self, title: str, body: str, author_id: int) -> Post:
        """Create a new post"""
        post = Post(title=title, body=body, author_id=author_id)
        self.db.add(post)
        self.db.commit()
        self.db.refresh(post)
        return post
    
    def read(self, post_id: int) -> Post | None:
        """Read a post by ID"""
        return self.db.query(Post).filter(Post.id == post_id).first()
    
    def read_all(self) -> list[Post]:
        """Read all posts"""
        return self.db.query(Post).all()
    
    def update(self, post_id: int, title: str, body: str) -> Post | None:
        """Update a post"""
        post = self.read(post_id)
        if post:
            post.title = title
            post.body = body
            self.db.commit()
            self.db.refresh(post)
        return post
    
    def delete(self, post_id: int) -> bool:
        """Delete a post"""
        post = self.read(post_id)
        if post:
            self.db.delete(post)
            self.db.commit()
            return True
        return False


# FastAPI route using repository
"""
@app.get("/posts/{post_id}")
def get_post(post_id: int, db: Session = Depends(get_db)):
    repo = PostRepository(db)
    post = repo.read(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post
"""


if __name__ == "__main__":
    print("""
    This file contains example patterns for using the SQLAlchemy ORM models.
    
    Do NOT run this file directly - it's for documentation/reference only.
    
    Copy the patterns into your repository classes and FastAPI routes.
    
    Key points:
    1. Always use SessionLocal() or Depends(get_db) to get a session
    2. Always close the session in a try/finally block
    3. Use db.commit() to persist changes
    4. Use db.rollback() to undo changes on error
    5. Access relationships as normal Python attributes
    6. Many-to-many relationships use the .append() method
    7. Use db.refresh() to reload from database after commit
    """)

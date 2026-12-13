// Mock data for the Dev Blog task.
// Copy this file into your project (for example lib/mock-data.ts) and serve it from YOUR API routes.
// Cover images come from picsum.photos: allow that host for next/image.

export type Author = {
  id: number;
  name: string;
  role: string;
};

export type Category = string;

export type Post = {
  id: number;
  title: string;
  body: string;
  category: Category;
  coverImage: string;
  authorId: number;
  createdAt: string; // ISO date
};

export const categories: Category[] = ["CSS", "React", "Testing", "TypeScript", "Performance", "Career"];

export const authors: Author[] = [
  { id: 1, name: "Emily Johnson", role: "Frontend developer" },
  { id: 2, name: "Michael Williams", role: "Full-stack developer" },
  { id: 3, name: "Sophia Brown", role: "QA engineer" },
  { id: 4, name: "James Davis", role: "Tech lead" },
];

const cover = (id: number) => `https://picsum.photos/seed/devblog-${id}/800/450`;

export const posts: Post[] = [
  { id: 1, title: "Why I switched to CSS Grid", category: "CSS", authorId: 1, createdAt: "2026-12-14T09:00:00Z", coverImage: cover(1),
    body: "For years I built every layout with flexbox. Grid felt like overkill until I rebuilt our dashboard with it and deleted half of the wrapper divs. Here is what changed, and when I still reach for flexbox." },
  { id: 2, title: "A beginner's guide to Server Components", category: "React", authorId: 2, createdAt: "2026-12-12T09:00:00Z", coverImage: cover(2),
    body: "Server Components changed how I think about React. Instead of fetching in an effect and juggling loading flags, the component itself waits for its data and sends finished HTML to the browser." },
  { id: 3, title: "Testing forms the way users use them", category: "Testing", authorId: 3, createdAt: "2026-12-10T09:00:00Z", coverImage: cover(3),
    body: "Stop testing state and start testing what people see. Find inputs by their label, type like a user, click the button and check the message on screen. Your tests get shorter and catch real bugs." },
  { id: 4, title: "10 tips for readable TypeScript", category: "TypeScript", authorId: 4, createdAt: "2026-12-08T09:00:00Z", coverImage: cover(4),
    body: "Name things for what they mean, prefer unions over booleans, let inference do the work, and keep types next to the code that uses them. Ten small habits that make a codebase easier to read." },
  { id: 5, title: "How caching made our app 3x faster", category: "Performance", authorId: 1, createdAt: "2026-12-06T09:00:00Z", coverImage: cover(5),
    body: "Most of our pages showed data that changed once a day, yet we fetched it on every request. Caching the right things, and only those, cut our load time by two thirds." },
  { id: 6, title: "Accessible modals from scratch", category: "React", authorId: 3, createdAt: "2026-12-04T09:00:00Z", coverImage: cover(6),
    body: "A modal needs more than a dark overlay. Focus has to move into it, stay inside it, and return when it closes, and Escape must close it. Here is a checklist and a small implementation." },
  { id: 7, title: "What I learned from my first code review", category: "Career", authorId: 2, createdAt: "2026-12-02T09:00:00Z", coverImage: cover(7),
    body: "My first pull request came back with 23 comments. It stung, but almost every one taught me something. How to read review feedback without taking it personally, and how to give it." },
  { id: 8, title: "Git commits your teammates will thank you for", category: "Career", authorId: 4, createdAt: "2026-11-30T09:00:00Z", coverImage: cover(8),
    body: "One change per commit, a message that says why, and no 'fix stuff'. Small commits make reviews faster and make it easy to find the change that broke something." },
  { id: 9, title: "Debugging with the Network tab", category: "Performance", authorId: 1, createdAt: "2026-11-28T09:00:00Z", coverImage: cover(9),
    body: "Before you add a console.log, open the Network tab. Status codes, request bodies, timing and what was cached: most data bugs are visible there in seconds." },
  { id: 10, title: "Loading states that don't annoy users", category: "React", authorId: 2, createdAt: "2026-11-26T09:00:00Z", coverImage: cover(10),
    body: "A spinner for 100 ms feels like a glitch, and a blank page for 3 seconds feels broken. Skeletons, streaming and showing what you already have make waiting feel shorter." },
  { id: 11, title: "Why your images make the page jump", category: "CSS", authorId: 3, createdAt: "2026-11-24T09:00:00Z", coverImage: cover(11),
    body: "An image without a width and height takes no space until it loads, then pushes everything down. Reserve the space and the jump disappears." },
  { id: 12, title: "Splitting a big component the right way", category: "React", authorId: 4, createdAt: "2026-11-22T09:00:00Z", coverImage: cover(12),
    body: "A 400-line component is hard to read and hard to test. Split by responsibility, not by size: data, layout and interaction usually want to live in different places." },
  { id: 13, title: "Mocking fetch without losing your mind", category: "Testing", authorId: 3, createdAt: "2026-11-20T09:00:00Z", coverImage: cover(13),
    body: "Mock at the edge of your app, not inside every component. One fake for the network keeps tests honest and easy to change when the API does." },
  { id: 14, title: "Generics explained with real examples", category: "TypeScript", authorId: 2, createdAt: "2026-11-18T09:00:00Z", coverImage: cover(14),
    body: "A generic is a type with a blank to fill in. Once you see it that way, useState<string>, Array<Post> and your own helpers all read the same." },
  { id: 15, title: "Container queries in practice", category: "CSS", authorId: 1, createdAt: "2026-11-16T09:00:00Z", coverImage: cover(15),
    body: "Media queries look at the screen; container queries look at the box. Cards that adapt to their column, not the window, are finally simple to build." },
  { id: 16, title: "Snapshot tests: when they help and when they hurt", category: "Testing", authorId: 4, createdAt: "2026-11-14T09:00:00Z", coverImage: cover(16),
    body: "A snapshot that nobody reads is just a file that fails. Keep them small, name what they protect, and prefer explicit assertions for behaviour." },
  { id: 17, title: "Strict mode is your friend", category: "TypeScript", authorId: 1, createdAt: "2026-11-12T09:00:00Z", coverImage: cover(17),
    body: "Turning on strict mode in an old project produces hundreds of errors. Each one is a bug that was waiting. How we fixed them one folder at a time." },
  { id: 18, title: "Measuring before optimizing", category: "Performance", authorId: 4, createdAt: "2026-11-10T09:00:00Z", coverImage: cover(18),
    body: "Guessing where an app is slow is usually wrong. Lighthouse, the Performance panel and real user timings tell you what to fix first." },
];
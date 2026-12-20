// Shows the posts from devlog-posts.js on the Devlog page.
// To add, change or delete posts, open devlog-editor.html instead.

// Makes one post. The editor uses this too, for its preview.
function makePost(post) {
    const card = document.createElement("article");
    card.className = "post";

    const title = document.createElement("h2");
    title.textContent = post.title || "Untitled";
    card.appendChild(title);

    const info = document.createElement("p");
    info.className = "post-info";
    info.textContent = formatDate(post.date);
    if (post.game) {
        const tag = document.createElement("span");
        tag.className = "post-tag";
        tag.textContent = post.game;
        info.appendChild(tag);
    }
    card.appendChild(info);

    if (post.image) {
        const picture = document.createElement("img");
        picture.src = "images/" + post.image;
        picture.alt = post.title || "Devlog picture";
        card.appendChild(picture);
    }

    // A blank line in the text starts a new paragraph
    for (const paragraph of (post.text || "").split(/\n\s*\n/)) {
        if (!paragraph.trim()) continue;
        const p = document.createElement("p");
        p.textContent = paragraph.trim();
        card.appendChild(p);
    }
    return card;
}

// Turns "2026-12-20" into "December 20, 2026"
function formatDate(date) {
    if (!date) return "";
    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric",
    });
}

const postList = document.getElementById("posts");
if (postList) {
    const posts = typeof devlogPosts === "undefined" ? [] : devlogPosts;
    if (posts.length === 0) {
        postList.textContent = "No posts yet!";
    }
    for (const post of posts) {
        postList.appendChild(makePost(post));
    }
}

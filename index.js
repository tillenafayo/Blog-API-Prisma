const fs = require("fs");
const express = require("express");
const server = express();
const { PrismaClient } = require("./generated/prisma");
const prisma = new PrismaClient();
const port = 5050;

//Middleware to parse JSON bodies
server.use(express.json());

// User Endpoints

// Signup Author
server.post("/users", async (req, res) => {
  const { username, email, password } = req.body;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(400).json({ error: "Email already exists" });

  const user = await prisma.user.create({
    data: { username, email, password },
  });
  res.json(user);
});

// Get a user by ID
server.get("/users/:id", async (req, res) => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({
    where: { id },
  });
  res.json(user);
});


// Blog Post Endpoints

// Create a new blog post

server.post("/posts", async (req, res) => {

  const { title, content, authorId } = req.body;

  try {   
    const user = await prisma.user.findUnique({ where: { id: authorId } });
    if (!user) {
      return res.status(400).json({ error: "Author not found" });
    }
    const newPost = await prisma.post.create({
      data: { title, content, authorId, authorUsername: user.username },
    });

    res.json(newPost);

    const logEntry = `POST CREATED: Post ID = ${newPost.id} by ${user.username} at ${new Date().toISOString()}\n`;

    try {
      fs.appendFileSync("./blog_activity.log", logEntry);
    } catch (err) {
      console.error("Logging failed:", err);
    }

    res.status(201).json({ message: "Post created", post: newPost });
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ error: "Failed to create post" });
  }
});



// Get all blog posts
server.get("/posts", async (req, res) => {
  const posts = await prisma.post.findMany();
  res.json(posts);
});

// Get a single blog post by ID
server.get("/posts/:id", async (req, res) => {
  const { id } = req.params;
  const post = await prisma.post.findUnique({
    where: { id: Number(id) },
  });
  res.json(post);
});

// Update a blog post
server.put("/posts/:id", async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;
  const post = await prisma.post.update({
    where: { id: Number(id) },
    data: { title, content },
  });
  res.json(post);
});


// Delete blog post with logging
server.delete("/posts/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.post.delete({ where: { id: Number(id) } });

    const logEntry = `POST DELETED: ${id} at ${new Date().toISOString()}\n`;
    fs.appendFileSync("blog_activity.log", logEntry);

    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    res.status(404).json({ error: "Post not found" });
  }
});


// // Create a new user
// server.post("/users", async (req, res) => {
//   const { username, email, password } = req.body;
//   const user = await prisma.user.create({
//     data: {
//       username,
//       email,
//       password,
//     },
//   });
//   res.json(user);
// });

// // Get all users
// server.get("/users", async (req, res) => {
//   const users = await prisma.user.findMany();
//   res.json(users);
// });



// // Update a user
// server.put("/users/:id", async (req, res) => {
//   const { id } = req.params;
//   const { username, email, password } = req.body;
//   const user = await prisma.user.update({
//     where: { id },
//     data: {
//       username,
//       email,
//       password,
//     },
//   });
//   res.json(user);
// });

// // Delete a user
// server.delete("/users/:id", async (req, res) => {
//   const { id } = req.params;
//   await prisma.user.delete({
//     where: { id },
//   });
//   res.sendStatus(204);
// });

// Start the server
server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

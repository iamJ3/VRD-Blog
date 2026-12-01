import { useEffect, useState } from "react";

async function apiRequest(path, method, body, token) {
  const headers = {};
  const options = { method: method, headers: headers };

  if (body) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  const response = await fetch("/api" + path, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export default function App() {
  const [posts, setPosts] = useState([]);
  const [session, setSession] = useState(null);
  const [authMode, setAuthMode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/posts", "GET", null, null)
      .then(function (postList) {
        setPosts(postList);
      })
      .catch(function (err) {
        setError(err.message);
      });

    const savedToken = localStorage.getItem("murmur-token");
    if (savedToken) {
      apiRequest("/auth/me", "GET", null, savedToken)
        .then(function (result) {
          setSession({ token: savedToken, user: result.user });
        })
        .catch(function () {
          localStorage.removeItem("murmur-token");
        });
    }
  }, []);

  async function handleAuth(event) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const account = {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
    };

    try {
      const result = await apiRequest(
        "/auth/" + authMode,
        "POST",
        account,
        null,
      );
      localStorage.setItem("murmur-token", result.token);
      setSession(result);
      setAuthMode("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePost(event) {
    event.preventDefault();
    setError("");

    const postForm = event.currentTarget;
    const formData = new FormData(postForm);
    const content = formData.get("content");

    try {
      const newPost = await apiRequest(
        "/posts",
        "POST",
        { content: content },
        session.token,
      );
      setPosts([newPost].concat(posts));
      postForm.reset();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(postId) {
    setError("");

    try {
      await apiRequest("/posts/" + postId, "DELETE", null, session.token);
      const remainingPosts = posts.filter(function (post) {
        return post._id !== postId;
      });
      setPosts(remainingPosts);
    } catch (err) {
      setError(err.message);
    }
  }

  function signOut() {
    localStorage.removeItem("murmur-token");
    setSession(null);
  }

  function canDelete(post) {
    if (!session) return false;
    if (session.user.role === "admin") return true;
    if (!post.author) return false;
    return session.user.id === post.author._id;
  }

  return (
    <main>
      <h1 className="bg-black">Virtual real desgin  Blog</h1>
      {session ? (
        <p className="flex items-center gap-3">
          {session.user.name} ({session.user.role}) 
             {/* // here is te role will be wriite
          n admin or user */}
          <button onClick={signOut}>Sign out</button>
        </p>
      ) : (
        <p>
          <button onClick={() => setAuthMode("login")}>Log in</button>
          <button onClick={() => setAuthMode("register")}>Register</button>
        </p>
      )}

      {error && <p role="alert">{error}</p>}

      {authMode && (
        <form onSubmit={handleAuth}>
          <h2>{authMode}</h2>
          {authMode === "register" && (
            <p>
              <input name="name" required maxLength="40" placeholder="Name" />
            </p>
          )}
          <p>
            <input name="email" type="email" required placeholder="Email" />
          </p>
          <p>
            <input
              name="password"
              type="password"
              minLength="8"
              required
              placeholder="Password"
            />
          </p>
          <button>{authMode}</button>
          <button type="button" onClick={() => setAuthMode("")}>Cancel</button>
        </form>
      )}

      {session ? (
        <form onSubmit={handlePost}>
          <p>
            <textarea
              name="content"
              required
              maxLength="280"
              placeholder="Write a post"
            />
          </p>
          <button>Post</button>
        </form>
      ) : (
        <p>Log in to post. Anyone can read the feed.</p>
      )}

      <h2>Feed</h2>
      {posts.map(function (post) {
        return (
          <article key={post._id}>
            <p>
              <p className="text-black ">{post.author ? post.author.name : "Unknown"}</p>
              {post.author && post.author.role === "admin" && " (admin)"}
              {canDelete(post) && (
                <button onClick={() => handleDelete(post._id)}>Delete</button>
              )}
            </p>
            <p>{post.content}</p>
          </article>
        );
      })}
    </main>
  );
}

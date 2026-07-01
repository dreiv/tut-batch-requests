const API_BASE_URL = "/api";

const output = document.getElementById("output") as HTMLPreElement;

const logToScreen = (data: any) => {
  output.textContent = JSON.stringify(data, null, 2);
};

// Standard individual requests
document.getElementById("btn-users")!.addEventListener("click", async () => {
  const res = await fetch(`${API_BASE_URL}/users`);
  logToScreen(await res.json());
});

document.getElementById("btn-posts")!.addEventListener("click", async () => {
  const res = await fetch(`${API_BASE_URL}/posts`);
  logToScreen(await res.json());
});

// Batch request combining multiple endpoints into one POST payload
document.getElementById("btn-batch")!.addEventListener("click", async () => {
  const batchPayload = {
    requests: [
      { endpoint: "/users" },
      { endpoint: "/posts" },
      { endpoint: "/comments" },
      { endpoint: "/invalid-route" },
    ],
  };

  const res = await fetch(`${API_BASE_URL}/batch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(batchPayload),
  });

  logToScreen(await res.json());
});

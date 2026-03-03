document.getElementById("notifyBtn").addEventListener("click", () => {
  // Send a message to the background script to trigger a notification
  chrome.runtime.sendMessage({ action: "notify" });
  alert("Notification triggered! Look at your system alerts.");
});

async function loadApiJson() {
  const output = document.getElementById("apiOutput");
  output.className = "api-output api-empty";
  output.textContent = "Loading...";
  const displayLimit = 1;

  const endpoints = [
    "https://chrome-extention-api.onrender.com/api/restaurants?limit=1",
    "https://chrome-extention-api.onrender.com/api/restaurants"
  ];

  let lastError = "Unknown error";

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint);
      if (!response.ok) {
        lastError = `Request to ${endpoint} failed: ${response.status}`;
        continue;
      }

      const data = await response.json();
      const count = Array.isArray(data.features) ? data.features.length : 0;
      const preview = {
        endpoint,
        featureCount: count,
        displayLimit,
        firstItems: Array.isArray(data.features)
          ? data.features.slice(0, displayLimit).map((item) => ({
              name: item?.properties?.name || "Unknown",
              address: item?.properties?.formatted || "Unknown"
            }))
          : [],
        rawKeys: Object.keys(data)
      };

      renderApiResult(preview);
      return;
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Unknown error";
    }
  }

  output.className = "api-output api-error";
  output.textContent =
    `Error: ${lastError}\n\n` +
    "Could not reach the restaurants API.\n" +
    "Expected endpoint: https://chrome-extention-api.onrender.com/api/restaurants (or ?limit=1)";
}

function renderApiResult(preview) {
  const output = document.getElementById("apiOutput");
  output.className = "api-output";
  output.innerHTML = "";

  const meta = document.createElement("div");
  meta.className = "api-meta";
  meta.innerHTML = `<strong>Showing:</strong> ${preview.firstItems.length} of ${preview.featureCount}<br><strong>Source:</strong> ${preview.endpoint}`;
  output.appendChild(meta);

  if (!preview.firstItems.length) {
    const empty = document.createElement("div");
    empty.className = "api-empty";
    empty.textContent = "No restaurants found in API response.";
    output.appendChild(empty);
    return;
  }

  preview.firstItems.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "api-item";

    const name = document.createElement("div");
    name.className = "api-item-name";
    name.textContent = `${index + 1}. ${item.name}`;

    const address = document.createElement("div");
    address.className = "api-item-address";
    address.textContent = item.address;

    card.appendChild(name);
    card.appendChild(address);
    output.appendChild(card);
  });
}

document.getElementById("loadJsonBtn").addEventListener("click", loadApiJson);

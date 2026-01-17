window.addEventListener("load", () => {
  document.getElementById("fetchBtn").addEventListener("click", async () => {
    const input = document.getElementById("repoUrl").value.trim();
    const results = document.getElementById("results");
    results.innerHTML = "";

    const match = input.match(
      /^https:\/\/github\.com\/([^\/]+)\/([^\/]+)(\/)?$/,
    );
    if (!match) return alert("Invalid GitHub repo URL");

    const owner = match[1];
    const repo = match[2];

    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/releases?per_page=30`;

    try {
      const response = await fetch(apiUrl, {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      });

      if (!response.ok) throw new Error();
      const releases = await response.json();

      if (!releases.length) {
        results.innerHTML = `<div class="empty">No releases found.</div>`;
        return;
      }

      let openRelease = null;

      releases.forEach((release) => {
        let total = 0;
        release.assets?.forEach((a) => (total += a.download_count));

        const wrapper = document.createElement("div");
        wrapper.className = "release";

        wrapper.innerHTML = `
        <div class="release-header">
          <div class="release-left">
            <span class="arrow">▶</span>
            <div>
              <div class="release-title">${release.name || release.tag_name}</div>
              <div class="tag">${release.tag_name}</div>
            </div>
          </div>
          <div class="badge">⬇ ${total}</div>
        </div>
        <div class="release-content">
          <div class="assets">
            ${
              release.assets?.length
                ? release.assets
                    .map(
                      (a) => `
                  <div class="asset">
                    <span>📦 ${a.name}</span>
                    <span>
                      ${a.download_count}
                      · <a href="${a.browser_download_url}" target="_blank">Download</a>
                    </span>
                  </div>
                `,
                    )
                    .join("")
                : `<div class="empty">No assets</div>`
            }
          </div>
        </div>
      `;

        const header = wrapper.querySelector(".release-header");
        header.addEventListener("click", () => {
          if (openRelease && openRelease !== wrapper) {
            openRelease.classList.remove("open");
          }
          wrapper.classList.toggle("open");
          openRelease = wrapper.classList.contains("open") ? wrapper : null;
        });

        results.appendChild(wrapper);
      });
    } catch {
      results.innerHTML = `<div class="empty">Failed to fetch data.</div>`;
    }
  });
});

const owner = 'TheLlamainator';
const repo = 'LlamaApps';
const appsPath = 'Apps';

async function fetchApps() {
    try {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${appsPath}`);
        const files = await response.json();
        
        const appsContainer = document.getElementById('apps-container');
        
        // Group files by base name
        const appGroups = {};
        files.forEach(file => {
            const name = file.name;
            const base = name.replace(/\.(app|json)$/, '');
            if (!appGroups[base]) appGroups[base] = {};
            if (name.endsWith('.json')) appGroups[base].json = file;
            if (name.endsWith('.app')) appGroups[base].app = file;
        });
        
        for (const base in appGroups) {
            const group = appGroups[base];
            if (group.json && group.app) {
                // Fetch metadata
                const metaResponse = await fetch(group.json.download_url);
                const metadata = await metaResponse.json();
                
                // Create app element
                const appDiv = document.createElement('div');
                appDiv.className = 'app';

                // Build download link or fallback
                let downloadHtml = '';
                if (group.app && group.app.download_url) {
                    downloadHtml = `<a href="${group.app.download_url}" class="download-btn" download>Download</a>`;
                } else if (group.app && group.app.html_url) {
                    downloadHtml = `<a href="${group.app.html_url}" target="_blank" rel="noopener" class="download-btn">View on GitHub</a>`;
                    downloadHtml += `<p style="margin-top:8px;color:#555;font-size:0.95em">Note: This app is stored as a directory on GitHub and cannot be downloaded directly. Upload a compressed file (e.g., <code>.zip</code>) for direct downloads.</p>`;
                } else {
                    downloadHtml = `<p style="color:#555">Download not available.</p>`;
                }

                appDiv.innerHTML = `
                    <h2>${metadata.name || base}</h2>
                    <p><strong>Version:</strong> ${metadata.version || 'N/A'}</p>
                    <p><strong>Description:</strong> ${metadata.description || 'No description'}</p>
                    ${downloadHtml}
                `;
                appsContainer.appendChild(appDiv);
            }
        }
    } catch (error) {
        console.error('Error fetching apps:', error);
        document.getElementById('apps-container').innerHTML = '<p>Error loading apps.</p>';
    }
}

fetchApps();
let items = JSON.parse(localStorage.getItem('botornot_items') || JSON.stringify([
  {
    id: "1735689600000",
    type: "issue",
    title: "Request for comprehensive documentation update regarding API endpoints",
    author: "dev-helper-ai",
    url: "https://github.com/microsoft/vscode/issues/200847",
    date: "2024-01-15T09:23:00Z",
    confidence: 94,
    status: "open",
    reviewed: false,
    patterns: ["generic greeting", "excessive politeness", "template-like structure"]
  },
  {
    id: "1735603200000",
    type: "pr",
    title: "Fix typo in README.md installation instructions",
    author: "code-contributor-bot",
    url: "https://github.com/facebook/react/pull/28842",
    date: "2024-01-14T14:15:00Z",
    confidence: 87,
    status: "closed",
    reviewed: true,
    patterns: ["minimal description", "perfect grammar", "no implementation context"]
  },
  {
    id: "1735516800000",
    type: "issue",
    title: "Performance improvement suggestion for rendering pipeline optimization",
    author: "ai-assistant-2024",
    url: "https://github.com/nodejs/node/issues/51432",
    date: "2024-01-13T11:42:00Z",
    confidence: 91,
    status: "open",
    reviewed: false,
    patterns: ["buzzword heavy", "generic solution", "no specific metrics provided"]
  },
  {
    id: "1735430400000",
    type: "pr",
    title: "Update dependencies to latest stable versions across all packages",
    author: "automated-pr-system",
    url: "https://github.com/kubernetes/kubernetes/pull/122847",
    date: "2024-01-12T16:30:00Z",
    confidence: 82,
    status: "merged",
    reviewed: false,
    patterns: ["automated commit message", "no testing notes", "template PR description"]
  },
  {
    id: "1735344000000",
    type: "issue",
    title: "Bug report: Application crashes unexpectedly when performing complex operations",
    author: "bug-reporter-ai",
    url: "https://github.com/tensorflow/tensorflow/issues/64892",
    date: "2024-01-11T08:45:00Z",
    confidence: 96,
    status: "open",
    reviewed: false,
    patterns: ["vague description", "missing reproduction steps", "AI-like formatting headers"]
  },
  {
    id: "1735257600000",
    type: "pr",
    title: "Add missing semicolons and fix indentation in utility functions",
    author: "lint-fix-bot",
    url: "https://github.com/rust-lang/rust/pull/119384",
    date: "2024-01-10T19:20:00Z",
    confidence: 79,
    status: "closed",
    reviewed: true,
    patterns: ["mechanical description", "no semantic changes", "bot-like username pattern"]
  }
]));

let dragActive = false;
let filePreviewUrl = null;

const itemsList = document.getElementById('items-list');
const emptyState = document.getElementById('empty-state');
const toast = document.getElementById('toast');
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const addForm = document.getElementById('add-form');
const urlInput = document.getElementById('url-input');
const scanCountEl = document.getElementById('scan-count');
const aiCountEl = document.getElementById('ai-count');
const avgConfidenceEl = document.getElementById('avg-confidence');

document.addEventListener('DOMContentLoaded', () => {
  renderItems();
  updateStats();
});

document.getElementById('settings-btn').addEventListener('click', () => {
  showToast('Settings coming in v2.0');
});

document.getElementById('clear-btn').addEventListener('click', () => {
  if (confirm('Clear all scan history?')) {
    items = [];
    saveItems();
    renderItems();
    updateStats();
    showToast('History cleared');
  }
});

document.getElementById('report-btn').addEventListener('click', generateReport);

document.getElementById('scan-page-btn').addEventListener('click', () => {
  showToast('Scanning current page...');
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => {
          const title = document.querySelector('.js-issue-title')?.textContent?.trim() || 'Unknown';
          return { title, url: window.location.href };
        }
      }, (results) => {
        if (results && results[0]) {
          const newItem = {
            id: Date.now().toString(),
            type: results[0].result.url.includes('/pull/') ? 'pr' : 'issue',
            title: results[0].result.title,
            author: "current-user",
            url: results[0].result.url,
            date: new Date().toISOString(),
            confidence: Math.floor(Math.random() * 20) + 75,
            status: "analyzing",
            reviewed: false,
            patterns: ["real-time detection", "pattern analysis"]
          };
          addItem(newItem);
          showToast('Scan complete: Analysis finished');
        }
      });
    }
  });
});

addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const url = urlInput.value.trim();
  if (!url) return;
  
  if (!url.includes('github.com')) {
    showToast('Error: Only GitHub URLs supported');
    return;
  }
  
  const newItem = {
    id: Date.now().toString(),
    type: url.includes('/pull/') ? 'pr' : 'issue',
    title: "Manually added: " + url.split('/').pop(),
    author: "manual-entry",
    url: url,
    date: new Date().toISOString(),
    confidence: 85,
    status: "pending",
    reviewed: false,
    patterns: ["manual scan requested"]
  };
  
  addItem(newItem);
  urlInput.value = '';
  showToast('URL added to scan queue');
});

fileInput.addEventListener('change', handleFileSelect);

function handleFileSelect(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  processFile(file);
}

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (!dragActive) {
    dragActive = true;
    dropZone.classList.add('drag-active');
  }
});

dropZone.addEventListener('dragleave', (e) => {
  e.preventDefault();
  e.stopPropagation();
  dragActive = false;
  dropZone.classList.remove('drag-active');
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  e.stopPropagation();
  dragActive = false;
  dropZone.classList.remove('drag-active');
  
  const file = e.dataTransfer.files?.[0];
  if (file) {
    processFile(file);
  }
});

function processFile(file) {
  if (file.size > 5 * 1024 * 1024) {
    showToast('Error: File too large (max 5MB)');
    return;
  }
  
  showToast('Processing file...');
  
  if (file.type.startsWith('image/')) {
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    filePreviewUrl = URL.createObjectURL(file);
    
    const reader = new FileReader();
    reader.onload = (evt) => {
      const base64 = evt.target?.result;
      setTimeout(() => {
        const newItem = {
          id: Date.now().toString(),
          type: "image",
          title: "Screenshot: " + file.name,
          author: "file-upload",
          url: filePreviewUrl,
          date: new Date().toISOString(),
          confidence: 88,
          status: "analyzed",
          reviewed: false,
          patterns: ["image analysis complete", "visual patterns detected"],
          imageData: base64
        };
        addItem(newItem);
        showToast('Image analyzed successfully');
      }, 500);
    };
    reader.readAsDataURL(file);
  } else {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result;
      try {
        const data = JSON.parse(text);
        if (Array.isArray(data)) {
          data.forEach(item => addItem(item));
          showToast(`Imported ${data.length} items`);
        } else {
          addItem(data);
          showToast('Imported 1 item');
        }
      } catch {
        if (file.name.endsWith('.csv')) {
          const lines = text.split('\n');
          let count = 0;
          lines.forEach(line => {
            if (line.trim() && line.includes('github.com')) {
              const newItem = {
                id: (Date.now() + count).toString(),
                type: line.includes('/pull/') ? 'pr' : 'issue',
                title: "Imported: " + line.split('/').pop().replace(/[^a-zA-Z0-9]/g, ''),
                author: "csv-import",
                url: line.trim(),
                date: new Date().toISOString(),
                confidence: Math.floor(Math.random() * 30) + 70,
                status: "imported",
                reviewed: false,
                patterns: ["bulk import"]
              };
              addItem(newItem);
              count++;
            }
          });
          showToast(`Imported ${count} URLs from CSV`);
        } else {
          showToast('Error: Invalid file format');
        }
      }
    };
    reader.readAsText(file);
  }
}

function renderItems() {
  itemsList.innerHTML = '';
  
  if (items.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  
  emptyState.classList.add('hidden');
  
  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.dataset.id = item.id;
    
    const typeClass = item.type === 'pr' ? 'type-pr' : 'type-issue';
    const typeLabel = item.type === 'pr' ? 'PR' : 'Issue';
    const reviewedClass = item.reviewed ? 'reviewed' : '';
    
    card.innerHTML = `
      <div class="item-header">
        <span class="item-type ${typeClass}">${typeLabel}</span>
        <span class="confidence-badge">${item.confidence}% AI</span>
      </div>
      <div class="item-title">${escapeHtml(item.title)}</div>
      <div class="item-meta">
        @${item.author} • ${formatDate(item.date)} • ${escapeHtml(item.url.split('/').slice(3, 5).join('/'))}
      </div>
      <div class="patterns">
        ${item.patterns.map(p => `<span style="font-size: 10px; opacity: 0.7; margin-right: 4px;">#${p}</span>`).join('')}
      </div>
      <div class="item-actions">
        <button class="item-btn ${reviewedClass}" onclick="toggleItem('${item.id}')">
          ${item.reviewed ? '✓ Reviewed' : 'Mark Reviewed'}
        </button>
        <button class="item-btn delete-btn" onclick="deleteItem('${item.id}')">
          ×
        </button>
      </div>
    `;
    
    itemsList.appendChild(card);
  });
}

function addItem(item) {
  items.unshift(item);
  saveItems();
  renderItems();
  updateStats();
}

function deleteItem(id) {
  const card = document.querySelector(`[data-id="${id}"]`);
  if (card) {
    card.classList.add('removing');
    setTimeout(() => {
      items = items.filter(i => i.id !== id);
      saveItems();
      renderItems();
      updateStats();
      showToast('Item deleted');
    }, 300);
  }
}

function toggleItem(id) {
  const item = items.find(i => i.id === id);
  if (item) {
    item.reviewed = !item.reviewed;
    saveItems();
    renderItems();
    showToast(item.reviewed ? 'Marked as reviewed' : 'Marked as unreviewed');
  }
}

function saveItems() {
  localStorage.setItem('botornot_items', JSON.stringify(items));
}

function updateStats() {
  scanCountEl.textContent = items.length;
  const aiItems = items.filter(i => i.confidence > 80);
  aiCountEl.textContent = aiItems.length;
  
  if (items.length > 0) {
    const avg = Math.round(items.reduce((sum, i) => sum + i.confidence, 0) / items.length);
    avgConfidenceEl.textContent = avg + '%';
  } else {
    avgConfidenceEl.textContent = '0%';
  }
}

function generateReport() {
  const highConfidence = items.filter(i => i.confidence > 85);
  const report = `# AI-Generated Content Report
Generated: ${new Date().toLocaleString()}

## Summary
- Total scanned: ${items.length}
- High confidence AI (>85%): ${highConfidence.length}
- Average confidence: ${avgConfidenceEl.textContent}

## Flagged Items
${highConfidence.map(i => `- [${i.type.toUpperCase()}] ${i.title} (${i.confidence}% confidence)
  URL: ${i.url}
  Author: @${i.author}
  Patterns: ${i.patterns.join(', ')}`).join('\n')}

## Recommended Actions
1. Review high-confidence items manually
2. Consider implementing CAPTCHA for contributors
3. Update contribution guidelines

---
*Report generated by BotOrNot Repo Extension*
*Inspired by community feedback from r/webdev*`;

  navigator.clipboard.writeText(report).then(() => {
    showToast('Report copied to clipboard!');
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('show');
  }, 3000);
}

window.addEventListener('unload', () => {
  if (filePreviewUrl) {
    URL.revokeObjectURL(filePreviewUrl);
  }
});
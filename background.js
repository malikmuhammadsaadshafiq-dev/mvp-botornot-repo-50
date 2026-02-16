chrome.runtime.onInstalled.addListener(() => {
  console.log('BotOrNot Repo installed');
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url?.includes('github.com')) {
    if (tab.url.includes('/issues/') || tab.url.includes('/pull/')) {
      chrome.scripting.executeScript({
        target: { tabId: tabId },
        func: analyzeGitHubPage,
      }).catch(err => console.error('Injection failed:', err));
    }
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanPage') {
    analyzeCurrentTab();
    sendResponse({ status: 'scanning' });
  }
  return true;
});

function analyzeCurrentTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: analyzeGitHubPage,
      });
    }
  });
}

function analyzeGitHubPage() {
  const aiPatterns = [
    /As an AI language model/gi,
    /I hope this (email|message|response) finds you well/gi,
    /I would be happy to assist/gi,
    /Please let me know if you need anything else/gi,
    /Thank you for reaching out/gi,
    /Best regards/gi,
    /I understand that you are looking for/gi,
    /Here (is|are) (some|a few) (ways|suggestions|ideas)/gi,
    /In conclusion/gi,
    /To summarize/gi,
    /Furthermore/gi,
    /Moreover/gi,
    /Additionally/gi,
    /^\s*(Hi|Hello|Hey)\s+there\s*$/gim,
    /I hope this helps!/gi,
    /Feel free to ask/gi,
    /I don't have (access to|information about)/gi,
    /my knowledge cutoff/gi,
    /I cannot (provide|give|offer)/gi,
    /It (seems|appears) that/gi,
    /Based on (your|the) (description|information)/gi
  ];
  
  const titleEl = document.querySelector('.js-issue-title');
  const bodyEl = document.querySelector('.comment-body');
  const comments = document.querySelectorAll('.comment-body');
  
  let textToAnalyze = '';
  if (titleEl) textToAnalyze += titleEl.textContent + ' ';
  if (bodyEl) textToAnalyze += bodyEl.textContent + ' ';
  
  comments.forEach(comment => {
    textToAnalyze += comment.textContent + ' ';
  });
  
  let matchCount = 0;
  const matchedPatterns = [];
  
  aiPatterns.forEach(pattern => {
    const matches = textToAnalyze.match(pattern);
    if (matches) {
      matchCount += matches.length;
      matchedPatterns.push(pattern.source.substring(0, 20) + '...');
    }
  });
  
  const wordCount = textToAnalyze.split(/\s+/).length;
  const density = matchCount / wordCount;
  let confidence = Math.min(Math.round(density * 500), 99);
  
  if (textToAnalyze.includes('As an AI')) confidence = Math.max(confidence, 95);
  if (textToAnalyze.includes('my knowledge cutoff')) confidence = Math.max(confidence, 98);
  
  if (confidence > 70) {
    chrome.runtime.sendMessage({
      action: 'detectionResult',
      data: {
        url: window.location.href,
        title: titleEl?.textContent?.trim() || 'Unknown',
        confidence: confidence,
        patterns: matchedPatterns.slice(0, 3),
        author: document.querySelector('.author')?.textContent?.trim() || 'unknown'
      }
    }).catch(() => {});
    
    const badge = document.createElement('div');
    badge.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: linear-gradient(135deg, #22d3ee, #ec4899);
      color: #000;
      padding: 12px 20px;
      border-radius: 8px;
      font-family: monospace;
      font-weight: bold;
      z-index: 9999;
      box-shadow: 0 0 20px rgba(34, 211, 238, 0.5);
      animation: slideIn 0.3s ease-out;
    `;
    badge.innerHTML = `🤖 AI Detected: ${confidence}% confidence`;
    document.body.appendChild(badge);
    
    setTimeout(() => {
      badge.style.opacity = '0';
      badge.style.transition = 'opacity 0.5s';
      setTimeout(() => badge.remove(), 500);
    }, 5000);
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'detectionResult') {
    chrome.storage.local.get(['recentDetections'], (result) => {
      const detections = result.recentDetections || [];
      detections.unshift({
        ...request.data,
        timestamp: Date.now(),
        id: Date.now().toString()
      });
      if (detections.length > 50) detections.pop();
      chrome.storage.local.set({ recentDetections: detections });
    });
  }
});
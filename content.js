// Content script for GitHub page integration
// Injected into github.com pages to analyze issues and PRs

(function() {
  'use strict';
  
  // Prevent double injection
  if (window.botornotInjected) return;
  window.botornotInjected = true;
  
  const BOT_PATTERNS = [
    /As an AI language model/gi,
    /I don't have (access to|the ability to)/gi,
    /(best practices|industry standard|state-of-the-art)/gi,
    /(leverage|utilize|implement|optimize|enhance)/gi,
    /(seamless|robust|scalable|efficient) (solution|architecture|implementation)/gi,
    /(Dear|Hello) (maintainer|team|developers)/gi,
    /I hope this (finds you well|message finds you)/gi,
    /(Please|Kindly) (review|consider|check)/gi,
    /(Thank you for your|Thanks for the) (time|consideration|review)/gi,
    /(Looking forward to|Awaiting) your (feedback|response|reply)/gi
  ];
  
  function analyzeText(text) {
    let score = 0;
    let matchedPatterns = [];
    
    BOT_PATTERNS.forEach((pattern, index) => {
      const matches = (text.match(pattern) || []).length;
      if (matches > 0) {
        score += matches * 10;
        matchedPatterns.push(index);
      }
    });
    
    // Check for generic structure
    const paragraphs = text.split('\n\n').filter(p => p.trim().length > 50);
    if (paragraphs.length >= 3) {
      const hasIntro = /^(This|Here|I|We|The following)/i.test(paragraphs[0]);
      const hasConclusion = /(Please|Thank|Best|Regards|Looking)/i.test(paragraphs[paragraphs.length - 1]);
      if (hasIntro && hasConclusion) score += 15;
    }
    
    return Math.min(score, 100);
  }
  
  function addConfidenceBadge(element, confidence) {
    if (element.querySelector('.botornot-badge')) return;
    
    const badge = document.createElement('div');
    badge.className = 'botornot-badge';
    
    const isHigh = confidence > 75;
    const color = isHigh ? '#dc2626' : confidence > 40 ? '#d97706' : '#059669';
    const bg = isHigh ? '#fee2e2' : confidence > 40 ? '#fef3c7' : '#d1fae5';
    
    badge.style.cssText = `
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      margin-left: 8px;
      background: ${bg};
      color: ${color};
      border: 1px solid ${color};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    `;
    
    badge.innerHTML = `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 6v6l4 2"/>
      </svg>
      ${confidence}% AI
    `;
    
    const header = element.querySelector('.timeline-comment-header, .gh-header-meta');
    if (header) {
      header.appendChild(badge);
    }
  }
  
  function scanPage() {
    // Scan issue/PR descriptions
    const comments = document.querySelectorAll('.timeline-comment, .comment-body, .markdown-body');
    
    comments.forEach(comment => {
      const text = comment.textContent || '';
      if (text.length < 100) return; // Skip short comments
      
      const confidence = analyzeText(text);
      if (confidence > 30) {
        addConfidenceBadge(comment, confidence);
      }
    });
    
    // Scan PR titles
    const title = document.querySelector('h1');
    if (title) {
      const titleText = title.textContent || '';
      const titleConfidence = analyzeText(titleText);
      if (titleConfidence > 50) {
        const badge = document.createElement('span');
        badge.style.cssText = `
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 600;
          margin-left: 12px;
          background: #fee2e2;
          color: #dc2626;
          border: 1px solid #dc2626;
          vertical-align: middle;
        `;
        badge.innerHTML = `🤖 ${titleConfidence}% AI Generated`;
        title.appendChild(badge);
      }
    }
  }
  
  // Run on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scanPage);
  } else {
    scanPage();
  }
  
  // Watch for dynamic content (GitHub SPA navigation)
  const observer = new MutationObserver((mutations) => {
    let shouldScan = false;
    mutations.forEach((mutation) => {
      if (mutation.addedNodes.length > 0) {
        shouldScan = true;
      }
    });
    if (shouldScan) {
      setTimeout(scanPage, 500);
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getPageContent') {
      const content = {
        title: document.querySelector('h1')?.textContent || '',
        body: document.querySelector('.comment-body, .markdown-body')?.textContent || '',
        url: window.location.href
      };
      sendResponse(content);
    }
  });
})();
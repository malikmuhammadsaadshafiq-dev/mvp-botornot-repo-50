<div align="center">

# BotOrNot Repo

**Browser extension detecting AI-generated GitHub issues and PRs**

![Chrome Extension](https://img.shields.io/badge/Chrome%20Extension-333?style=flat-square) ![OpenAI API](https://img.shields.io/badge/OpenAI%20API-333?style=flat-square)
![AI Powered](https://img.shields.io/badge/AI-Powered-blueviolet?style=flat-square)
![Type](https://img.shields.io/badge/Type-Browser%20Extension-blue?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-13%2F14-brightgreen?style=flat-square)

</div>

---

## Problem

Maintainers overwhelmed by AI bots submitting low-quality PRs and spam issues to open source projects

## Who Is This For?

Open source maintainers and GitHub users


## Inspiration & Source

This product was built to address **real user needs** discovered from community feedback:

- **r/webdev**: [A Matplotlib maintainer closed a pull request made by an AI. The "AI" went on to](https://reddit.com/r/webdev/comments/1r3umod/a_matplotlib_maintainer_closed_a_pull_request/) (879 upvotes, 127 comments)
- **r/webdev**: [We have a plague of AI generated slop "apps" on this sub promoted by AI itself](https://reddit.com/r/webdev/comments/1r43lja/we_have_a_plague_of_ai_generated_slop_apps_on/) (618 upvotes, 100 comments)

> Built because real people asked for it.


## Features

- **Scan issue/PR text for AI generation patterns**
- **Confidence score badge on GitHub interface**
- **One-click report template generation**

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Chrome Extension | Core dependency |
| OpenAI API | Core dependency |
| Kimi K2.5 (NVIDIA) | AI/LLM integration |

## Getting Started

### Prerequisites

- Google Chrome or any Chromium-based browser
- Developer mode enabled in chrome://extensions

### Installation

1. Clone the repository
```bash
git clone https://github.com/malikmuhammadsaadshafiq-dev/mvp-botornot-repo.git
cd mvp-botornot-repo
```

2. Open Chrome and navigate to `chrome://extensions`
3. Enable **Developer mode** (toggle in top-right)
4. Click **Load unpacked** and select the project folder
5. The extension icon will appear in your toolbar

## Usage Guide

### Core Workflows

**1. Scan issue/PR text for AI generation patterns**
   - Navigate to the relevant section in the app
   - Follow the on-screen prompts to complete the action
   - Results are displayed in real-time

**2. Confidence score badge on GitHub interface**
   - Navigate to the relevant section in the app
   - Follow the on-screen prompts to complete the action
   - Results are displayed in real-time

**3. One-click report template generation**
   - Navigate to the relevant section in the app
   - Follow the on-screen prompts to complete the action
   - Results are displayed in real-time

### AI Features

This app uses **Kimi K2.5** via NVIDIA API for intelligent processing.

To use AI features, add your NVIDIA API key:
```bash
# Create .env.local file
echo "NVIDIA_API_KEY=nvapi-your-key" > .env.local
```

Get a free API key at [build.nvidia.com](https://build.nvidia.com)


## Quality Assurance

| Test | Status |
|------|--------|
| Has state management | ✅ Pass |
| Has form/input handling | ✅ Pass |
| Has click handlers (2+) | ✅ Pass |
| Has demo data | ✅ Pass |
| Has loading states | ✅ Pass |
| Has user feedback | ✅ Pass |
| No placeholder text | ✅ Pass |
| Has CRUD operations | ✅ Pass |
| Has empty states | ✅ Pass |
| Has responsive layout | ✅ Pass |
| Has search/filter | ⚠️ Needs attention |
| Has tab navigation | ✅ Pass |
| Has data persistence | ✅ Pass |
| No dead links | ✅ Pass |

**Overall Score: 13/14**

## Project Structure

```
├── manifest.json         # Extension manifest (V3)
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic
├── popup.css             # Popup styles
├── background.js         # Service worker
└── icons/                # Extension icons
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License — use freely for personal and commercial projects.

---

<div align="center">

**Built autonomously by [NeuraFinity MVP Factory](https://github.com/malikmuhammadsaadshafiq-dev/NeuraFinity)** — an AI-powered system that discovers real user needs and ships working software.

</div>

# QM License Finder v0.1

A licensing partner identification system that helps licensing professionals identify and rank best-fit licensee/manufacturer partners for brands.

## Overview

QM License Finder is a human-in-the-loop decision and prioritization system that:
- Produces a client-ready A-tier list (3-5 companies) with specific rationale and proof points
- Reduces time-to-shortlist by ~40-50%
- Delivers discovery value by surfacing companies you may not have known

## Features

- **Fast Project Intake**: Create projects with brand requirements in 60-90 seconds
- **AI-Powered Candidate Generation**: Generate potential licensing partners via LLM
- **Smart Scoring & Tiering**: 8-criteria scoring with weighted algorithm
- **A/B/C Tier Classification**: Automatic tiering with configurable caps
- **Outreach Draft Generation**: Warm professional email drafts for A-tier candidates
- **Export Options**: CSV export and printable HTML reports

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: SQLite with Prisma ORM
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **LLM**: OpenAI or Anthropic (configurable)

## Setup

### Prerequisites

- Node.js 18+
- npm
- OpenAI API key OR Anthropic API key

### Installation

1. Clone the repository and install dependencies:

```bash
cd QMmvp
npm install
```

2. Copy the environment file and configure:

```bash
cp .env.example .env
```

3. Edit `.env` with your settings:

```env
# Database (default works out of box)
DATABASE_URL="file:./dev.db"

# Authentication
# The default hash is for password: "password123"
# To generate a new hash: npx bcryptjs <your-password>
AUTH_PASSWORD_HASH="$2a$10$K7L1OJ45/4Y2nIvhRVpCe.FSmhDdWoXehVzJptJ/op0lSsvqNu9mu"
JWT_SECRET="your-secret-key-at-least-32-characters"

# LLM Provider (choose one)
LLM_PROVIDER="openai"  # or "anthropic"

# OpenAI
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4-turbo"

# OR Anthropic
ANTHROPIC_API_KEY="sk-ant-..."
ANTHROPIC_MODEL="claude-3-5-sonnet-20241022"
```

4. Initialize the database:

```bash
npx prisma migrate dev
```

5. Start the development server:

```bash
npm run dev
```

6. Open http://localhost:3000 and login:
   - Email: any email address (creates/finds user)
   - Password: `password123` (or whatever you configured)

## Usage

### 1. Create a Project

1. Click "New Project" from the projects page
2. Fill in the intake form:
   - Project name and brand name
   - Brand category (e.g., "Outdoor Lifestyle")
   - Product types sought (e.g., "Drinkware", "Home Goods")
   - Price tier (Value/Mid-Market/Premium/Luxury)
   - Distribution preference (Mass/Specialty/Boutique/DTC)
   - Target geography
   - Optional: keywords, constraints, exclude list

### 2. Source Candidates

Three options:
- **Generate with AI**: Click "Generate with AI" to get 10-15 candidates from the LLM
- **Upload CSV**: Upload a CSV with columns: `name`, `website` (optional), `notes` (optional)
- **Add Manually**: Click "Add Manually" to add individual companies

### 3. Score Candidates

Click "Score All Candidates" to run the scoring algorithm. Each candidate receives:
- 8 individual criterion scores (0-100)
- A weighted total score
- A tier assignment (A/B/C or Disqualified)
- Rationale bullets and proof points
- Confidence level (High/Medium/Low)

### 4. Review Results

The results page shows:
- Summary counts by tier
- A-tier candidates (max 5) with full details
- B-tier candidates (max 7)
- C-tier and Disqualified (collapsed)

### 5. Generate Outreach

For A-tier candidates, click "Generate Outreach Draft" to create a warm professional email template.

### 6. Export

- **CSV**: Download all candidates with scores
- **PDF**: View printable HTML report (use browser print to PDF)

## Scoring Algorithm

### Criteria & Weights

| Criterion | Weight |
|-----------|--------|
| Category Fit | 30% |
| Distribution Alignment | 30% |
| Licensing Activity | 20% |
| Scale Appropriateness | 5% |
| Quality/Reputation | 5% |
| Geographic Coverage | 5% |
| Recent Momentum | 2.5% |
| Manufacturing Capability | 2.5% |

### Tier Assignment

- **A-Tier**: Score ≥ 75, Confidence ≠ Low, capped at 5
- **B-Tier**: Score ≥ 55, capped at 7
- **C-Tier**: Remaining candidates
- **Disqualified**: Any disqualifier triggered

### Disqualifiers

- Distribution completely mismatched
- Category expertise entirely wrong
- Dormant/dead (24+ months no activity)
- Known quality issues or scandals
- Extreme scale mismatch

## Assumptions

1. Single user per instance (multi-tenant deferred)
2. No search API integration - evidence is user-provided links only
3. "Not on exhibitor list" = user-provided exclude list
4. Scale thresholds are qualitative (emerging/mid/large)
5. PDF export = printable HTML (browser print to PDF)
6. No personal contact details stored or generated
7. No client names, deal terms, or counterparty names stored

## Anchor Scenario

Test the system with this scenario:

> Premium outdoor lifestyle brand (Yeti/Patagonia aesthetic) expanding into home goods: drinkware, coolers, outdoor entertaining accessories.
> - Price: $40-$150 (Premium tier)
> - Channels: REI, independent outdoor retailers, upscale home goods boutiques (Specialty)
> - Geography: US + Canada

Expected results:
- 3-5 A-tier names with non-generic rationale
- At least 1-2 names you didn't already know
- Specific proof points and next-step suggestions

## Next Iteration Backlog

1. Search API integration (SerpAPI/Bing) for automated evidence
2. True exhibitor list comparison (upload/licensed lists)
3. Quantitative scale thresholds (employee count, revenue bands)
4. Multi-tenant support
5. Native PDF generation
6. Outcome learning report (criteria correlation analysis)
7. Light CRM push stubs
8. Custom tone descriptions for outreach

## Project Structure

```
src/
├── app/
│   ├── (authenticated)/     # Protected routes
│   │   └── projects/        # Project pages
│   ├── api/                 # API routes
│   └── login/               # Login page
├── components/
│   ├── ui/                  # Base UI components
│   ├── layout/              # Layout components
│   ├── projects/            # Project-specific components
│   ├── candidates/          # Candidate management
│   ├── results/             # Results view
│   └── feedback/            # Feedback components
└── lib/
    ├── llm/                 # LLM integration
    ├── scoring/             # Scoring algorithm
    └── export/              # Export utilities
```

## License

Private - All rights reserved

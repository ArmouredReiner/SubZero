# SubZero - Subscription Killer App

A modern, mobile-responsive web app that helps you track all your subscriptions, monitor upcoming payments, detect unused subscriptions, and suggest cancellations to save money.

![SubZero](https://img.shields.io/badge/SubZero-Subscription%20Killer-blueviolet)

## Features

### Core Features

- **Subscription Dashboard** - Clean card layout showing all active subscriptions with:
  - Service name and category icon
  - Cost per billing cycle
  - Next payment date with countdown
  - Color-coded usage indicators (green/yellow/red)

- **Add Subscription Flow** - Simple modal with:
  - Service name with autocomplete suggestions
  - Price and billing cycle (weekly/monthly/yearly)
  - Category selection
  - Next payment date

- **Usage Tracking System**
  - Mark subscriptions as "Used this week" or "Not used"
  - Usage Score (0-100) calculated based on engagement
  - Visual progress rings on each card

- **Unused Subscription Detection**
  - Automatic flagging of low-engagement subscriptions
  - "You Might Want to Cancel" section with reasoning
  - Quick dismiss option

- **Payment Calendar**
  - Monthly view with charge indicators
  - Color-coded by amount (green <$20, amber $20-50, red >$50)
  - Click any date to see detailed charges

- **Savings Tracker**
  - Total monthly/yearly spending
  - Potential savings calculation
  - Pie chart by category
  - Bar chart showing 6-month trend
  - Smart recommendations

- **Dark/Light Mode** - Toggle between themes

### Bonus Features

- CSV export of subscriptions
- Data stored locally (localStorage)
- Mobile-first responsive design
- Smooth animations

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Charts:** Recharts
- **State:** React Context + useReducer
- **Storage:** localStorage

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Navigate to project directory
cd subzero

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
subzero/
├── src/
│   ├── app/                    # Next.js app router
│   │   ├── globals.css         # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Main page
│   ├── components/
│   │   ├── ui/                 # Reusable UI components
│   │   ├── layout/            # Header, TabNav
│   │   ├── subscriptions/    # Subscription cards, modals
│   │   ├── calendar/          # Payment calendar
│   │   └── savings/           # Savings tracker, settings
│   ├── context/               # React Context providers
│   ├── lib/                   # Types, utilities
│   └── data/                 # Mock data
├── public/
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## Usage

1. **Add Subscriptions** - Click "Add Subscription" button
2. **Track Usage** - Mark subscriptions as used/not used
3. **View Recommendations** - Check flagged subscriptions
4. **Calendar View** - See upcoming charges
5. **Export Data** - Download CSV in Settings

## License

MIT
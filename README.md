# 🇮🇳 India Biz Directory

A mobile-first local business directory web app for India — built with React, Tailwind CSS, shadcn/ui, Supabase, and Claude AI.

## Features

### For Business Owners
- **Free business listing** with name, category, address, pincode, phone, WhatsApp, photos, website
- **AI-powered description generator** — click "Generate with AI" and Claude writes a professional 2-3 sentence description
- **Business hours manager** with day-by-day open/closed toggles
- **Photo gallery** with cover photo, logo, and up to 5 gallery photos
- **Social media links** (Instagram, Facebook)
- **5-step listing wizard** for smooth mobile onboarding

### For Users
- **Search & browse** businesses by name, city, pincode, state, category
- **Filter sidebar** with verified-only toggle
- **Grid / List view** toggle for search results
- **Category quick-filters** (scrollable chip bar)
- **Premium business profiles** with cover photo, logo, contact buttons

### Business Profile Page
- Cover photo with gradient overlay
- Logo + business name + verified badge
- Live "Open Now / Closed" status
- Tap to call, WhatsApp chat, Google Maps directions
- Photo gallery with lightbox
- Full business hours (highlights today)
- Website + social links tabs

### India-Specific Categories (36+)
Restaurant, Dhaba, Sweet Shop, Bakery & Café, Gym, Yoga Studio, Hospital, Clinic, Pharmacy, Salon, Spa, Auto Repair, Kirana Store, Electrician, Plumber, Coaching Center, Tour Guide, and many more.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS + shadcn/ui (Radix UI) |
| Routing | React Router v6 |
| Auth & DB | Supabase (PostgreSQL + Auth) |
| AI | Anthropic Claude API (claude-opus-4-6) |
| Icons | Lucide React |

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` with your Supabase + Anthropic API keys.

### 3. Set Up Supabase
Run `supabase-schema.sql` in your Supabase SQL Editor.

### 4. Run
```bash
npm run dev
```

## Demo Mode
Click "Demo User" or "Demo Owner" on the auth page to explore without Supabase setup.

## AI Description Generator
Uses Claude API (claude-opus-4-6) with streaming to generate professional business descriptions based on name, category, city, and tags.
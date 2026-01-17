# 🚀 MarketMind - AI-Powered Marketing Platform

> **Intelligent Campaign Management & Content Creation Platform**

MarketMind is a comprehensive marketing automation platform that streamlines campaign management, content creation, and team collaboration with AI-powered features.

---

## ✨ Features

### 🎯 Campaign Management
- Create and manage marketing campaigns
- Track campaign progress and performance
- Organize content by platform (Instagram, Twitter, LinkedIn, Facebook)
- Real-time collaboration with team members

### ✍️ Advanced Content Editor
- Rich text formatting (Bold, Italic, Underline)
- Lists (Bullet & Numbered)
- Hashtags and Mentions
- Banner image upload
- Auto-save functionality
- Live preview mode
- Engagement predictor with scoring

### 🖼️ Asset Library
- Upload and manage marketing assets
- Image preview and organization
- Download assets
- AI image generation (coming soon)
- Asset picker for content

### 🤖 AI Content Generation
- Powered by Groq AI (Llama 3.1)
- Generate marketing copy instantly
- Customizable tone and style
- Platform-specific optimization
- Save directly to campaigns

### 👥 Role-Based Access Control
- **Marketer** - Full access to all features
- **Creator** - Content creation and asset management
- **Editor** - Read-only review mode

### 📅 Additional Features
- Content calendar
- Team management
- Campaign analytics
- Scheduled posts tracking

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React

### Backend
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Storage:** Supabase Storage
- **API:** Next.js API Routes

### AI Integration
- **Provider:** Groq
- **Model:** Llama 3.1 70B

---

## 📋 Prerequisites

- Node.js 18+ and npm
- Supabase account
- Groq API key

---

## 🚀 Quick Start

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd HM067_HackMatrix
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.1-70b-versatile
```

### 4. Database Setup
Run these SQL scripts in Supabase SQL Editor:

```bash
# 1. Setup database schema
fix_signup_database.sql

# 2. Setup campaign progress tracking
supabase_campaign_progress.sql

# 3. (Optional) Setup storage for assets
setup_storage.sql

# 4. (Optional) Add test data
insert_simple_campaigns.sql
```

### 5. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📊 Database Schema

### Core Tables
- `users` - User profiles with roles
- `campaigns` - Marketing campaigns
- `content` - Campaign content pieces
- `assets` - Media assets library

### Key Features
- Row Level Security (RLS) enabled
- Automatic timestamps
- Foreign key relationships
- Progress tracking triggers

---

## 🎨 User Roles

### Marketer (Full Access)
- ✅ Create/Edit/Delete campaigns
- ✅ Manage team members
- ✅ Upload assets
- ✅ Use AI generator
- ✅ Full content editing

### Creator (Content Focus)
- ✅ Create/Edit content
- ✅ Upload assets
- ✅ Use AI generator
- ❌ Cannot create campaigns
- ❌ Cannot manage team

### Editor (Review Only)
- ✅ View campaigns
- ✅ Review content (read-only)
- ❌ Cannot edit content
- ❌ Cannot upload assets
- ❌ Cannot use AI generator

---

## 🚀 Deployment

### Deploy to Vercel

1. **Push to GitHub**
```bash
git add .
git commit -m "Ready for deployment"
git push
```

2. **Import to Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Add environment variables
- Deploy!

3. **Configure Supabase**
- Add Vercel URL to Supabase allowed origins
- Update redirect URLs for authentication

### Build Command
```bash
npm run build
```

### Environment Variables (Production)
Add all variables from `.env.local` to Vercel dashboard.

---

## 📁 Project Structure

```
HM067_HackMatrix/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   ├── assets/            # Asset library page
│   │   ├── campaigns/         # Campaign pages
│   │   ├── collaborate/       # Content editor
│   │   ├── dashboard/         # Main dashboard
│   │   └── generate/          # AI generator
│   ├── components/            # React components
│   │   ├── editor/           # Editor components
│   │   └── ui/               # UI components
│   └── lib/                   # Utilities
│       └── supabase/         # Supabase client
├── public/                    # Static assets
├── .env.local                 # Environment variables
└── package.json              # Dependencies
```

---

## 🔧 Configuration

### Supabase Setup
1. Create new Supabase project
2. Run database migration scripts
3. Enable email authentication
4. (Optional) Create storage bucket for assets

### Groq API Setup
1. Get API key from [console.groq.com](https://console.groq.com)
2. Add to `.env.local`
3. Test AI generation feature

---

## 🎯 Key Features Explained

### Content Editor
- **Auto-save:** Saves every 1.5 seconds
- **Rich Text:** Markdown-style formatting
- **Preview:** Real-time formatted preview
- **Banner Upload:** Add images to content
- **Engagement Score:** AI-powered engagement prediction

### Campaign Management
- **Progress Tracking:** Automatic calculation
- **Content Count:** Real-time updates
- **Team Collaboration:** Share with team members
- **Status Management:** Active/Draft/Completed

### AI Generation
- **Smart Prompts:** Context-aware generation
- **Platform Optimization:** Tailored for each platform
- **Tone Control:** Adjust writing style
- **Quick Save:** Save directly to campaigns

---

## 🐛 Troubleshooting

### Common Issues

**Build Fails:**
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

**Database Connection Error:**
- Check Supabase URL and keys
- Verify RLS policies are set
- Check network connection

**Authentication Issues:**
- Verify email confirmation is disabled (dev)
- Check redirect URLs in Supabase
- Clear browser cookies

---

## 📝 Development

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
npm start
```

### Lint Code
```bash
npm run lint
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is created for Hack Matrix 4.0 hackathon.

---

## 👥 Team

**Project:** MarketMind
**Event:** Hack Matrix 4.0
**Institution:** PCCOE

---

## 🙏 Acknowledgments

- Next.js for the amazing framework
- Supabase for backend infrastructure
- Groq for AI capabilities
- Lucide for beautiful icons

---

## 📞 Support

For issues and questions:
- Check existing documentation
- Review Supabase logs
- Check browser console for errors

---

**Built with ❤️ for Hack Matrix 4.0**
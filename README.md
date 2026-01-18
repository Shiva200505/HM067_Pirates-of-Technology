**[HM067] [PCCOE]**  
# **MarketMind - AI-Powered Marketing Platform**  

## **📌 Purpose of the Website**  
MarketMind is a comprehensive web-based marketing automation platform designed to streamline campaign management, content creation, and team collaboration with AI-powered features for modern marketing teams.

### **How It Works?**  
- Marketers can create and manage marketing campaigns across multiple social media platforms.
- Creators can generate engaging content using AI-powered tools and templates.
- Editors can review and approve content in a collaborative workflow.
- The platform uses AI to generate content, suggest hashtags, and predict engagement scores.

### **How It Helps Organizations?**  
- Reduces content creation time by 70% with AI-powered generation.
- Centralizes campaign management across multiple platforms.
- Enhances team collaboration with role-based access control.
- Improves content quality with engagement prediction and readability scoring.
- Streamlines workflow with automated scheduling and version control.

---

## **🌟 Features**  

✔ **AI Content Generation** - Generate marketing copy instantly using Groq AI (Llama 3.1 70B)  
✔ **Campaign Management** - Create, organize, and track marketing campaigns by platform  
✔ **Advanced Content Editor** - Rich text formatting with auto-save and live preview  
✔ **Asset Library** - Upload, manage, and organize marketing assets with Supabase Storage  
✔ **Hashtag Generator** - AI-powered hashtag suggestions for maximum reach  
✔ **Engagement Predictor** - AI-based scoring to predict content performance  
✔ **Role-Based Access Control** - Marketer, Creator, and Editor roles with specific permissions  
✔ **Content Calendar** - Visual scheduling for multi-platform posts  
✔ **Template Library** - Pre-built templates for quick content creation  
✔ **Team Collaboration** - Share campaigns and collaborate in real-time  
✔ **Responsive Design** - Fully optimized for mobile, tablet, and desktop users  

---

## **🖼️ Screenshots**  
Here are some screenshots showcasing the MarketMind platform:  

**🔹 Dashboard**  
<img width="2561" height="2048" alt="image" src="https://github.com/user-attachments/assets/8984d5d5-988b-4b73-95fe-81049e5aea32" />
  

**🔹 AI Content Generator**  
<img width="2561" height="2350" alt="image" src="https://github.com/user-attachments/assets/05790318-c494-41fa-8e45-626a75c2dedd" />
 

**🔹 Campaign Management**  
<img width="2561" height="1437" alt="image" src="https://github.com/user-attachments/assets/9337b764-cb63-4934-99db-cca1e95c44da" />
  

**🔹 Advanced Content Editor**  
<img width="2561" height="2606" alt="image" src="https://github.com/user-attachments/assets/12e0320a-11a8-48ef-aaea-7c5d31e89b89" />


**🔹 Asset Library**  
<img width="2561" height="2582" alt="image" src="https://github.com/user-attachments/assets/0f000e10-8d7d-414f-911b-49ed0dcda642" />
  

---

## **🌍 Deployed URL**  
🔗 **[Access the Live Platform](https://hm-067-hack-matrix-wybk.vercel.app/)** *(Deploy to get your URL)*

---

## **🎥 Demo Video**  
📽️ **[[Watch the Demo]](https://drive.google.com/drive/folders/1N1QqIeNR4E4QSMZKhgwAaqxE1TK8Y-yy?usp=drive_link)(#)** *(Add your video link)*

---

## **🛠️ Tech Stack & APIs Used**  

- **Frontend:** Next.js 14 (React), TypeScript, Tailwind CSS  
- **Backend:** Next.js API Routes, Supabase  
- **Database:** Supabase (PostgreSQL)  
- **Authentication:** Supabase Auth  
- **Storage:** Supabase Storage  
- **AI Integration:** Groq API (Llama 3.1 70B)  
- **Deployment:** Vercel  
- **Icons:** Lucide React  

---

## **📊 System Architecture**

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Browser    │  │   Tablet     │  │   Mobile     │          │
│  │  (Desktop)   │  │              │  │              │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                    │
│         └─────────────────┴─────────────────┘                    │
│                           │                                      │
└───────────────────────────┼──────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                            │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              Next.js 14 (React + TypeScript)           │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │    │
│  │  │  Pages   │  │Components│  │  Hooks   │            │    │
│  │  │  (App    │  │  (UI +   │  │ (State   │            │    │
│  │  │  Router) │  │  Editor) │  │  Logic)  │            │    │
│  │  └──────────┘  └──────────┘  └──────────┘            │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              Tailwind CSS (Styling)                    │    │
│  └────────────────────────────────────────────────────────┘    │
└───────────────────────────┬──────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API/BUSINESS LAYER                           │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │           Next.js API Routes (Serverless)              │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │    │
│  │  │/api/     │  │/api/ai/  │  │/api/     │            │    │
│  │  │campaigns │  │generate  │  │assets    │            │    │
│  │  └──────────┘  └──────────┘  └──────────┘            │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │    │
│  │  │/api/     │  │/api/     │  │/api/     │            │    │
│  │  │content   │  │team      │  │auth      │            │    │
│  │  └──────────┘  └──────────┘  └──────────┘            │    │
│  └────────────────────────────────────────────────────────┘    │
└───────────┬─────────────────────────┬────────────────────────────┘
            │                         │
            ▼                         ▼
┌─────────────────────┐    ┌─────────────────────────────────┐
│   EXTERNAL APIs     │    │      DATA LAYER                 │
│                     │    │                                 │
│  ┌──────────────┐  │    │  ┌──────────────────────────┐  │
│  │   Groq AI    │  │    │  │   Supabase Platform      │  │
│  │  (Llama 3.1) │  │    │  │                          │  │
│  │              │  │    │  │  ┌────────────────────┐  │  │
│  │ - Content    │  │    │  │  │  PostgreSQL DB     │  │  │
│  │   Generation │  │    │  │  │  ┌──────────────┐  │  │  │
│  │ - Hashtags   │  │    │  │  │  │ • users      │  │  │  │
│  │ - AI Tasks   │  │    │  │  │  │ • campaigns  │  │  │  │
│  └──────────────┘  │    │  │  │  │ • content    │  │  │  │
│                     │    │  │  │  │ • assets     │  │  │  │
└─────────────────────┘    │  │  │  │ • team       │  │  │  │
                           │  │  │  └──────────────┘  │  │  │
                           │  │  └────────────────────┘  │  │
                           │  │                          │  │
                           │  │  ┌────────────────────┐  │  │
                           │  │  │  Supabase Auth     │  │  │
                           │  │  │  • Email/Password  │  │  │
                           │  │  │  • OAuth           │  │  │
                           │  │  │  • JWT Tokens      │  │  │
                           │  │  └────────────────────┘  │  │
                           │  │                          │  │
                           │  │  ┌────────────────────┐  │  │
                           │  │  │  Supabase Storage  │  │  │
                           │  │  │  • Asset Files     │  │  │
                           │  │  │  • Images/Videos   │  │  │
                           │  │  │  • Documents       │  │  │
                           │  │  └────────────────────┘  │  │
                           │  └──────────────────────────┘  │
                           └─────────────────────────────────┘
                                         │
                                         ▼
                           ┌─────────────────────────────┐
                           │   DEPLOYMENT LAYER          │
                           │                             │
                           │  ┌──────────────────────┐  │
                           │  │   Vercel Platform    │  │
                           │  │  • CDN               │  │
                           │  │  • Serverless Funcs  │  │
                           │  │  • Auto Scaling      │  │
                           │  │  • SSL/HTTPS         │  │
                           │  └──────────────────────┘  │
                           └─────────────────────────────┘
```

**Role-Based Access Control:**
- **Marketer** → Full access (Create campaigns, manage team, all features)
- **Creator** → Content focus (Create content, upload assets, use AI)
- **Editor** → Review only (Read-only access, review content)

---

## **🚀 Upcoming Features**  

🔹 **Social Media API Integration:** Direct posting to Instagram, Twitter, LinkedIn  
🔹 **Advanced Analytics:** Campaign performance tracking and insights  
🔹 **A/B Testing:** Test multiple content variations  
🔹 **Multi-Language Support:** Content generation in multiple languages  
🔹 **Image Generation:** AI-powered image creation with DALL-E  
🔹 **Sentiment Analysis:** Analyze content tone and sentiment  
🔹 **Collaboration Chat:** Real-time team communication  

---

## **📖 How to Fork/Clone the Project?**  

### **1. Fork the Repository**  
Click the "Fork" button on GitHub.

### **2. Clone the Repository**  
```bash
git clone https://github.com/Shiva200505/HM067_HackMatrix.git
cd HM067_HackMatrix
```

### **3. Install Dependencies**  
```bash
npm install
```

### **4. Setup Environment Variables**  
Create a `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
```

### **5. Setup Database**  
Run these SQL scripts in Supabase SQL Editor:
```bash
# 1. Setup database schema
fix_signup_database.sql

# 2. Setup campaign progress tracking
supabase_campaign_progress.sql

# 3. (Optional) Setup storage for assets
setup_storage.sql
```

### **6. Run Development Server**  
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### **7. Build for Production**  
```bash
npm run build
npm start
```

---

## **🔐 Getting API Keys**

### **Supabase Setup:**
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Get your URL and Anon Key from Settings → API

### **Groq API Setup:**
1. Go to [console.groq.com](https://console.groq.com)
2. Sign up and create an API key
3. Add to `.env.local`

---

## **📩 Contact Us**  
If you have any questions, feedback, or issues, feel free to reach out to us.

### **👨‍💻 Our Team**  

**Team HM067 - PCCOE**

**Shivam Sawant**  
📧 shivamsawant9754@gmail.com  
🔗 [GitHub](https://github.com/Shiva200505)  

**[Rhushikesh Godase]**  
📧 godaserushikesh07@gmail.com  
🔗 [GitHub](https://github.com/Aeagon07)  

**[Yash Chhabdiya]**  
📧 chhabdiyayash03@gmail.com  
🔗 [GitHub](https://github.com/yash-chhabdiya)  

**[Vishwajeet Barade]**  
📧 baradevishwajeet15@gmail.com  
🔗 [GitHub](https://github.com/vishwajeet-barade)  

---

## **🏆 Hackathon Information**

**Event:** Hack Matrix 4.0  
**Problem Statement:** PS007 - AI-Powered Marketing Platform  
**Theme:** Business, Finance & Digital Economy  
**SDG:** SDG 8 - Decent Work and Economic Growth  
**Institution:** PCCOE (Pimpri Chinchwad College of Engineering)  

---

## **📜 License**  
This project is licensed under the **MIT License**.  

---

## **🙏 Acknowledgments**

- **Next.js** - Amazing React framework
- **Supabase** - Backend infrastructure
- **Groq** - Lightning-fast AI inference
- **Vercel** - Seamless deployment
- **Lucide** - Beautiful icons

---

## **📈 Project Stats**

![GitHub Stars](https://img.shields.io/github/stars/Shiva200505/HM067_HackMatrix?style=social)
![GitHub Forks](https://img.shields.io/github/forks/Shiva200505/HM067_HackMatrix?style=social)
![GitHub Issues](https://img.shields.io/github/issues/Shiva200505/HM067_HackMatrix)
![GitHub License](https://img.shields.io/github/license/Shiva200505/HM067_HackMatrix)

---

🚀 **Thank You for Using MarketMind!**  
We hope this project revolutionizes your marketing workflow and boosts team productivity. 💜

**Built with ❤️ for Hack Matrix 4.0**

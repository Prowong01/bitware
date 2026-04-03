# Medinova - AI-Powered Medical Education Platform

<p align="center">
  <img src="./frontend/public/ai-brain-medical-simulation.png" alt="Medinova AI Medical Simulation" width="400">
</p>

<p align="center">
  <strong>Transform medical education through personalized AI patient simulations</strong>
</p>

<p align="center">
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#getting-started"><strong>Getting Started</strong></a> ·
  <a href="#tech-stack"><strong>Tech Stack</strong></a> ·
  <a href="#project-structure"><strong>Project Structure</strong></a> ·
  <a href="#development"><strong>Development</strong></a>
</p>

---

## About Medinova

Medinova is an AI-powered medical education platform that enables medical institutions to train students through immersive patient simulation experiences. The platform solves the critical problem of limited access to diverse patient cases for medical students by providing scalable, AI-generated patient simulations that prepare students for real-world clinical encounters.

### The Problem We Solve

Medical institutions struggle to provide consistent, diverse, and scalable patient interaction experiences for students due to:
- Limited access to real patients
- Scheduling constraints
- Standardization challenges
- Resource limitations

### Our Solution

Medinova provides a comprehensive multi-tenant platform that transforms medical education through:
- **AI Patient Simulations**: Interactive conversations with AI-generated patients
- **Scalable Case Management**: Create, edit, and assign medical cases at scale
- **Performance Analytics**: Track student progress and learning outcomes
- **Multi-Tenant Architecture**: Secure data isolation for different institutions

## Features

### 🤖 AI Patient Simulation Engine
- **Realistic Patient Interactions**: AI-powered patient conversations using advanced language models
- **Diverse Case Scenarios**: Wide variety of medical conditions and patient presentations
- **Real-time Feedback**: Immediate scoring and feedback on clinical performance
- **Conversation History**: Complete session tracking and review capabilities

### 👥 Multi-Tenant User Management
- **Role-Based Access Control**: Separate interfaces for Institution Admins, Educators, and Students
- **Institutional Isolation**: Complete data separation between different medical institutions
- **Secure Authentication**: Built on Supabase Auth with comprehensive security measures
- **User Dashboard**: Personalized experiences based on user roles and permissions

### 📚 Comprehensive Case Management
- **Case Creation & Editing**: Intuitive tools for educators to create medical scenarios
- **Case Assignment**: Assign specific cases to classes with deadlines and attempt limits
- **Case Library**: Access to institutional and public case collections
- **Version Control**: Track case modifications and maintain educational consistency

### 🎓 Class & Student Management
- **Class Organization**: Create and manage student groups and rosters
- **Assignment Tracking**: Monitor student progress on assigned cases
- **Performance Analytics**: Detailed insights into student learning outcomes
- **Progress Monitoring**: Real-time visibility into student engagement and completion

### 📊 Advanced Analytics
- **Student Performance**: Individual and cohort performance tracking
- **Learning Outcomes**: Competency mapping and skill development insights
- **Usage Analytics**: Platform utilization and engagement metrics
- **Institutional Reporting**: Institution-wide performance and usage reports

### 🔒 Enterprise Security
- **Data Encryption**: End-to-end encryption for all sensitive medical education data
- **Compliance Ready**: FERPA-compliant architecture with HIPAA considerations
- **Audit Trails**: Comprehensive logging of all user actions and data access
- **Multi-Factor Authentication**: Enhanced security for institutional access

## Tech Stack

### Frontend
- **[Next.js 15](https://nextjs.org/)** - React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe development
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS framework
- **[shadcn/ui](https://ui.shadcn.com/)** - High-quality React component library
- **[Radix UI](https://www.radix-ui.com/)** - Unstyled, accessible UI primitives

### Backend & Database
- **[Supabase](https://supabase.com/)** - Backend-as-a-Service with PostgreSQL
- **[Supabase Auth](https://supabase.com/auth)** - Authentication and user management
- **[Supabase Database](https://supabase.com/database)** - PostgreSQL with real-time subscriptions
- **[Python](https://python.org/)** - Backend services and AI agents
- **[CrewAI](https://crewai.com/)** - AI agent framework for medical case generation

### UI Components & Visualization
- **[Lucide React](https://lucide.dev/)** - Beautiful & consistent icon library
- **[Recharts](https://recharts.org/)** - Composable charting library for analytics
- **[Next Themes](https://github.com/pacocoursey/next-themes)** - Theme switching capabilities

### Development Tools
- **ESLint** - Code linting and quality assurance
- **Prettier** - Code formatting
- **PostCSS** - CSS processing and optimization

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Python 3.8+ for backend services
- A Supabase project ([Create one here](https://database.new))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd medinova
   ```

2. **Set up Frontend**
   ```bash
   cd frontend
   npm install
   
   # Create environment file
   cp .env.example .env.local
   # Edit .env.local with your Supabase credentials
   ```

3. **Set up Backend**
   ```bash
   cd ../backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   
   In `frontend/.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

   You can find these values in your [Supabase Project Settings](https://supabase.com/dashboard/project/_/settings/api).

5. **Start the services**
   
   Frontend (in `frontend/` directory):
   ```bash
   npm run dev
   ```
   
   Backend (in `backend/` directory):
   ```bash
   python src/main.py
   ```

   The frontend will be available at [http://localhost:3000](http://localhost:3000).

### First Steps

1. **Create an account** as an Institution Admin
2. **Set up your institution** profile and settings
3. **Add educators and students** to your institution
4. **Create your first medical case** using the case management tools
5. **Assign cases to classes** and start monitoring student progress

## Project Structure

```
medinova/
├── frontend/                     # Next.js application
│   ├── app/                      # Next.js App Router pages
│   │   ├── auth/                 # Authentication pages
│   │   ├── dashboard/            # Role-based dashboards
│   │   │   ├── admin/           # Institution admin interface
│   │   │   ├── educator/        # Educator dashboard and tools
│   │   │   └── student/         # Student learning interface
│   │   ├── protected/           # Protected routes
│   │   └── simulation/          # AI patient simulation interface
│   ├── components/              # Reusable React components
│   │   ├── educator/            # Educator-specific components
│   │   ├── simulation/          # Medical simulation components
│   │   ├── student/             # Student dashboard components
│   │   └── ui/                  # Base UI components (shadcn/ui)
│   ├── lib/                     # Utility libraries
│   │   └── supabase/           # Supabase client configuration
│   ├── types/                   # TypeScript type definitions
│   │   └── medical.ts          # Medical education specific types
│   └── public/                  # Static assets
├── backend/                     # Python services and AI agents
│   ├── src/                     # Python source code
│   │   ├── core/               # Core business logic
│   │   │   ├── patient_case_generation/ # AI case generation
│   │   │   └── research_agent/ # Medical research agents
│   │   ├── api/                # API endpoints
│   │   └── services/           # Backend services
│   └── requirements.txt        # Python dependencies
├── CLAUDE.md                    # Development guidelines
└── README.md                    # This file
```

## User Roles & Permissions

### Institution Administrator
- Manage institutional users and roles
- Monitor platform usage and analytics
- Control subscription and billing settings
- Access institution-wide reporting

### Medical Educator
- Create and edit medical cases
- Manage classes and student rosters
- Assign cases with deadlines and limits
- Track student performance and progress
- Access detailed analytics dashboards

### Medical Student
- Practice with assigned cases from educators
- Access AI patient simulations
- Generate additional practice cases
- Review session history and performance
- Track personal learning progress

## Development

### Development Server

Frontend (run from `frontend/` directory):
```bash
# Start development server with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

Backend (run from `backend/` directory):
```bash
# Start backend services
python src/main.py

# Install/update dependencies
pip install -r requirements.txt
```

### Code Quality

This project follows TypeScript best practices and includes:
- ESLint configuration for code quality
- TypeScript for type safety
- Component-based architecture
- Responsive design principles

### Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Architecture Principles

### Multi-Tenant Design
- Complete data isolation between institutions
- Role-based access control throughout the application
- Scalable architecture supporting multiple institutions

### Security First
- All sensitive data encrypted at rest and in transit
- Comprehensive audit trails for compliance
- Authentication and authorization on every request

### Educational Focus
- User experience designed specifically for medical education
- Performance analytics tailored to learning outcomes
- Scalable case management for diverse medical scenarios

## Roadmap

- **Phase 1**: Core multi-tenant platform with basic case management
- **Phase 2**: Enhanced analytics and class management features
- **Phase 3**: Advanced AI optimizations and performance improvements
- **Phase 4**: Enterprise features and commercial marketplace

## Support

For technical support and questions:
- Check the documentation in `/docs` (coming soon)
- Review existing issues and discussions
- Contact the development team for institutional support

---

**Medinova** - Transforming medical education through AI-powered patient simulations

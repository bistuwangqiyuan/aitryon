# AI Outfit Try-On Web Application Design Document

## Overview

This design document outlines the technical architecture and implementation approach for the AI Outfit Try-On web application. The system leverages modern web technologies including Next.js 15 with App Router, React 19, Tailwind CSS v4, and integrates with Alibaba Cloud's Bailian Tongyi AI试衣 API for virtual try-on functionality.

### Technology Stack
- **Frontend Framework**: Next.js 15 with App Router
- **UI Components**: shadcn/ui with Radix Primitives
- **Styling**: Tailwind CSS v4 with OKLCH colors
- **Database**: Vercel PostgreSQL
- **ORM**: Prisma with connection pooling
- **Authentication**: NextAuth.js v5
- **API Integration**: Alibaba Cloud Bailian Tongyi API
- **Deployment**: Vercel with Edge Functions
- **State Management**: React Server Components + Client State
- **Image Processing**: Next.js Image Optimization + Sharp

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        UI[React UI Components]
        SC[Server Components]
        CC[Client Components]
    end
    
    subgraph "Application Layer"
        API[Next.js API Routes]
        SA[Server Actions]
        MW[Middleware]
    end
    
    subgraph "Data Layer"
        CACHE[Redis Cache]
        DB[(PostgreSQL)]
        STORAGE[Vercel Blob Storage]
    end
    
    subgraph "External Services"
        AIAPI[Alibaba Cloud AI API]
        AUTH[Auth Provider]
    end
    
    UI --> SC
    UI --> CC
    SC --> SA
    CC --> API
    SA --> DB
    API --> DB
    API --> AIAPI
    MW --> AUTH
    API --> STORAGE
    SA --> CACHE
```

### Request Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant Client
    participant Server
    participant Database
    participant AI_API
    participant Storage
    
    User->>Client: Upload images
    Client->>Server: POST /api/tryon/create
    Server->>Storage: Store images
    Server->>Database: Create session record
    Server->>AI_API: Submit async task
    AI_API-->>Server: Return task_id
    Server-->>Client: Return session_id
    
    loop Poll for completion
        Client->>Server: GET /api/tryon/status/:id
        Server->>AI_API: Check task status
        AI_API-->>Server: Return status/result
        Server-->>Client: Return status
    end
    
    Client->>Server: GET /api/tryon/result/:id
    Server->>Database: Update with result
    Server-->>Client: Return try-on image
```

## Components and Interfaces

### Core Components Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth group
│   │   ├── login/
│   │   └── register/
│   ├── (main)/                   # Main app group
│   │   ├── layout.tsx            # Main layout with header/footer
│   │   ├── page.tsx              # Home page
│   │   ├── tryon/
│   │   │   ├── page.tsx          # Try-on interface
│   │   │   └── [id]/page.tsx     # Try-on result
│   │   ├── gallery/
│   │   └── profile/
│   ├── api/                      # API routes
│   │   ├── auth/[...nextauth]/
│   │   ├── tryon/
│   │   │   ├── create/
│   │   │   ├── status/[id]/
│   │   │   └── result/[id]/
│   │   └── images/
│   └── globals.css
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   ├── tryon/
│   │   ├── ImageUploader.tsx
│   │   ├── TryOnProcessor.tsx
│   │   ├── ResultDisplay.tsx
│   │   └── HistoryGallery.tsx
│   └── shared/
├── lib/
│   ├── api/
│   │   ├── alibaba-cloud.ts     # AI API client
│   │   └── rate-limiter.ts
│   ├── db/
│   │   ├── prisma.ts
│   │   └── seed.ts
│   └── utils/
└── types/
```

### Key Component Interfaces

```typescript
// Image Uploader Component
interface ImageUploaderProps {
  type: 'person' | 'garment';
  onUpload: (file: File) => Promise<void>;
  maxSize?: number;
  acceptedFormats?: string[];
}

// Try-On Processor
interface TryOnProcessorProps {
  personImage: string;
  garmentImage: string;
  onComplete: (resultUrl: string) => void;
  onError: (error: Error) => void;
}

// AI API Client Interface
interface AITryOnClient {
  createTask(params: TryOnParams): Promise<TaskResponse>;
  getTaskStatus(taskId: string): Promise<TaskStatus>;
  validateImage(file: File): Promise<ValidationResult>;
}
```

## Data Models

### Database Schema (Prisma)

```prisma
// schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  sessions      Session[]
  tryOnSessions TryOnSession[]
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model TryOnSession {
  id              String         @id @default(cuid())
  userId          String
  personImageUrl  String
  garmentImageUrl String
  resultImageUrl  String?
  taskId          String?        @unique
  status          TryOnStatus    @default(PENDING)
  error           String?
  metadata        Json?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt
  
  user            User           @relation(fields: [userId], references: [id])
  
  @@index([userId, createdAt])
  @@index([taskId])
}

model SampleImage {
  id          String        @id @default(cuid())
  type        ImageType
  url         String
  description String?
  tags        String[]
  isActive    Boolean       @default(true)
  createdAt   DateTime      @default(now())
  
  @@index([type, isActive])
}

enum TryOnStatus {
  PENDING
  PROCESSING
  SUCCEEDED
  FAILED
}

enum ImageType {
  PERSON
  GARMENT
}
```

### API Response Types

```typescript
// Task creation response
interface CreateTaskResponse {
  sessionId: string;
  taskId: string;
  status: 'pending';
  estimatedTime: number;
}

// Status check response
interface StatusResponse {
  status: 'pending' | 'processing' | 'succeeded' | 'failed';
  progress?: number;
  resultUrl?: string;
  error?: {
    code: string;
    message: string;
  };
}
```

## Error Handling

### Error Categories and Handling Strategy

```typescript
// Custom error types
class AIAPIError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: any
  ) {
    super(message);
  }
}

// Error handler middleware
async function errorHandler(error: unknown) {
  if (error instanceof AIAPIError) {
    // Handle AI API specific errors
    switch (error.code) {
      case 'InvalidParameter':
        return { error: 'Invalid image format or size', code: 400 };
      case 'RateLimitExceeded':
        return { error: 'Too many requests, please try again later', code: 429 };
      case 'TaskTimeout':
        return { error: 'Processing taking longer than expected', code: 504 };
      default:
        return { error: 'AI processing failed', code: 500 };
    }
  }
  
  // Generic error handling
  console.error('Unhandled error:', error);
  return { error: 'An unexpected error occurred', code: 500 };
}
```

### User-Facing Error Messages

```typescript
const ERROR_MESSAGES = {
  UPLOAD_SIZE: 'Image must be between 5KB and 5MB',
  UPLOAD_FORMAT: 'Please upload JPG, JPEG, PNG, BMP, or HEIC images',
  PERSON_VALIDATION: 'Please upload a full-body, front-facing photo',
  GARMENT_VALIDATION: 'Please upload a clear image of the clothing item',
  API_UNAVAILABLE: 'AI service is temporarily unavailable',
  RATE_LIMIT: 'You have reached the maximum number of try-ons. Please wait a moment.',
  NO_FALLBACK: 'Unable to process your request. Please ensure your images meet the requirements.'
};
```

## Testing Strategy

### Test Structure

```
tests/
├── unit/
│   ├── api/
│   │   ├── alibaba-cloud.test.ts
│   │   └── rate-limiter.test.ts
│   ├── components/
│   │   ├── ImageUploader.test.tsx
│   │   └── TryOnProcessor.test.tsx
│   └── utils/
├── integration/
│   ├── api/
│   │   └── tryon-workflow.test.ts
│   ├── db/
│   │   └── prisma.test.ts
│   └── auth/
└── e2e/
    ├── tryon-flow.spec.ts
    ├── auth-flow.spec.ts
    └── error-scenarios.spec.ts
```

### Testing Approach

1. **Unit Tests**
   - Component rendering and interaction
   - API client methods with mocked responses
   - Utility functions and validators
   - Error handling scenarios

2. **Integration Tests**
   - Complete try-on workflow with mocked AI API
   - Database operations with test database
   - Authentication flow
   - Rate limiting behavior

3. **E2E Tests**
   - Full user journey from upload to result
   - Error recovery scenarios
   - Performance under load
   - Mobile responsiveness

### Mock Strategy for AI API

```typescript
// Mock AI API for testing
class MockAIClient implements AITryOnClient {
  async createTask(params: TryOnParams): Promise<TaskResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      request_id: 'mock-request-123',
      output: {
        task_id: 'mock-task-456',
        task_status: 'PENDING'
      }
    };
  }
  
  async getTaskStatus(taskId: string): Promise<TaskStatus> {
    // Simulate processing states
    const states = ['PENDING', 'PROCESSING', 'SUCCEEDED'];
    const randomState = states[Math.floor(Math.random() * states.length)];
    
    return {
      task_status: randomState,
      image_url: randomState === 'SUCCEEDED' ? 'https://mock-result.jpg' : undefined
    };
  }
}
```

## Security Considerations

### API Key Management
- Store API keys in Vercel environment variables
- Never expose keys in client-side code
- Implement key rotation mechanism
- Use separate keys for development/production

### Image Security
- Validate all uploaded images server-side
- Implement virus scanning for uploads
- Store images in isolated blob storage
- Generate signed URLs with expiration

### Rate Limiting
- Implement per-user rate limits
- Track API usage in database
- Queue management for concurrent requests
- Gradual backoff for repeated failures

### Data Privacy
- Implement data retention policies
- Allow users to delete their data
- Encrypt sensitive data at rest
- Audit log for data access

## Performance Optimizations

### Image Optimization
- Use Next.js Image component with automatic optimization
- Implement progressive image loading
- Compress images before upload
- Cache processed images

### API Performance
- Implement request queuing for rate limits
- Use connection pooling for database
- Cache frequently accessed data
- Optimize database queries with indexes

### Frontend Performance
- Implement code splitting by route
- Use React Server Components where possible
- Optimize bundle size with tree shaking
- Implement skeleton loading states

### Caching Strategy
```typescript
// Redis caching implementation
const cache = {
  async get(key: string) {
    return redis.get(key);
  },
  
  async set(key: string, value: any, ttl = 3600) {
    return redis.setex(key, ttl, JSON.stringify(value));
  },
  
  async invalidate(pattern: string) {
    const keys = await redis.keys(pattern);
    if (keys.length) {
      await redis.del(...keys);
    }
  }
};
```

## Deployment Configuration

### Vercel Configuration
```json
// vercel.json
{
  "functions": {
    "app/api/tryon/create/route.ts": {
      "maxDuration": 30
    },
    "app/api/tryon/status/[id]/route.ts": {
      "maxDuration": 10
    }
  },
  "env": {
    "DASHSCOPE_API_KEY": "@dashscope-api-key",
    "DATABASE_URL": "@database-url",
    "NEXTAUTH_SECRET": "@nextauth-secret"
  }
}
```

### Environment Variables
```env
# .env.local
DATABASE_URL="postgresql://..."
DASHSCOPE_API_KEY="sk-b513f7401850443fbb18b095868f81ea"
ALIBABA_TONGYI_API_KEY="sk-5354ea96c69b44ed96705e8e446f84f9"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here"
BLOB_READ_WRITE_TOKEN="vercel_blob_..."
```

This design provides a robust, scalable architecture for the AI outfit try-on application with proper error handling, security measures, and performance optimizations while strictly adhering to the requirement of using real APIs without any mock or fallback data.
import fs from "fs";
import path from "path";

const FOLDER_MAP: Record<string, string> = {
  "titan-arena": "Titan arena",
  "intrusion-detection-system": "Intrusion-detection-system",
  "pdf-editor": "PDF Editor",
  "lung-cancer-detection": "lung cancer",
  "authcore": "AUth module",
  "dbt-project-wallet": "DBT project wallet",
};

const STATIC_READMES: Record<string, string> = {
  "titan-arena": `# 🌌 Titan Arena

Titan Arena is a premium, high-fidelity esports tournament management platform engineered for low-latency tournament orchestration, secure financial transactions, and high-engagement user experiences.

---

## 🏗️ Architecture Overview

Titan Arena is a **polyglot microservices** system. The Node.js backend handles realtime API traffic and publishes domain events to **Apache Kafka**. A dedicated **Java/Spring Boot** engine consumes those events to perform intensive bracket computation and match orchestration, fully decoupled from the user-facing API.

\`\`\`mermaid
graph TD
    subgraph "Frontend Layer (React 19 + Vite)"
        UI["SPA (GSAP / Three.js)"]
        Store["Zustand Store (Auth/Sync)"]
        Axios["Axios Interceptors"]
    end

    subgraph "Node.js Backend (Express.js)"
        API["REST API — Port 5000"]
        Auth["Firebase JWT Auth Guard"]
        Modules["Domain Modules\\n(Wallet / KYC / Tournament / Match / Admin ...)"]
        Consumers["Kafka Consumers\\n(Notification / Stats)"]
    end

    subgraph "Java Tournament Engine (Spring Boot 3.2)"
        JavaAPI["Bracket REST API — Port 8080"]
        KConsumer["Kafka Consumer\\n(tournament.created / match.completed)"]
        BracketSvc["Bracket Service\\n(Single Elimination)"]
        KProducer["Kafka Producer\\n(match.scheduled)"]
    end

    subgraph "Infrastructure Layer"
        Kafka[("Apache Kafka + Zookeeper")]
        PG[("PostgreSQL 16 (Drizzle ORM)")]
        Redis[("Redis 7 (Cache / Sessions)")]
        Firebase["Firebase Auth (Identity)"]
    end

    UI --> Store --> Axios
    Axios -- "Bearer JWT" --> API
    API --> Auth --> Firebase
    Auth --> Modules
    Modules --> PG
    Modules -- "publishEvent()" --> Kafka
    Kafka --> KConsumer --> BracketSvc --> KProducer --> Kafka
    Kafka --> Consumers --> PG
    API -- "GET /api/brackets/:id" --> JavaAPI
    Modules --> Redis
\`\`\`

### Event Bus — Kafka Topics

| Topic | Publisher | Consumer(s) |
| --- | --- | --- |
| \`user.registered\` | Node.js (\`userSync.service\`) | Welcome / Analytics |
| \`tournament.created\` | Node.js (\`tournament.controller\`) | Java Engine (bracket gen) |
| \`tournament.started\` | Node.js (\`tournament.controller\`) | Notification Consumer |
| \`tournament.ended\` | Node.js (\`tournament.controller\`) | Notification + Stats |
| \`match.completed\` | Node.js (\`match.controller\`) | Java Engine + Notification + Stats |
| \`match.scheduled\` | Java Engine | Notification Consumer |
| \`wallet.credited\` | Node.js (\`wallet.service\`) | Ledger & Audit |
| \`wallet.debited\` | Node.js (\`wallet.service\`) | Ledger & Audit |
| \`kyc.approved\` | Node.js (\`kyc.controller\`) | Role Promotion |

---

## 👥 Role Matrix

| Role | Primary Scope | Key Capabilities |
| --- | --- | --- |
| Player | Personal account & participation | Join tournaments, wallet, stats, disputes, notifications |
| Host | Own tournament operations | Create/manage tournaments, check-ins, streams, declare winners |
| Admin | Platform operations | Manage tournaments, users, hosts, applications, disputes, revenue |
| SuperAdmin | Full platform governance | Policy control, elevated governance, top-level system administration |

---

## 📂 System Services Breakdown

- **esports-frontend (Port 80)**: React 19 SPA with Nginx, GSAP VFX, and Zustand state management.
- **esports-backend (Port 5000)**: Express API with Drizzle ORM (25+ PostgreSQL tables) and Kafka event publishing.
- **esports-tournament-engine (Port 8080)**: Java 21 / Spring Boot 3.2 bracket computation service.
- **esports-postgres (Port 5432)**: PostgreSQL 16 relational database.
- **esports-redis (Port 6379)**: Redis 7 session & leaderboard caching.
- **esports-kafka (Port 9092)**: Apache Kafka event streaming message broker.
`,

  "intrusion-detection-system": `# 🛡️ Intrusion Detection System (IDS)

> **Enterprise-Grade, Full-Stack, Real-Time Network Threat Sniffing & Analytics Platform**

---

## 📌 Executive Overview

The **Intrusion Detection System (IDS)** is a high-performance network security platform engineered to inspect live packet streams, apply stateful heuristic threat detection algorithms, and deliver real-time security alerts to a modern browser dashboard with sub-50ms latency.

By interfacing directly with the host machine's Network Interface Card (NIC) via native C-bindings (**Pcap4j** / **Npcap**), the backend sniffs OSI Layer 3 (IPv4) and Layer 4 (TCP/UDP/ICMP) packets. Identified threats are persisted to a **MySQL** database for forensic auditing and simultaneously broadcasted to a **React 18** frontend over **STOMP WebSockets**.

---

## 🏗️ System Architecture & Data Pipeline

The system uses a decoupled **Producer-Processor-Consumer** pipeline:

\`\`\`text
               ┌──────────────────────────────────────────┐
               │    Network Interface Card (NIC Wire)     │
               └────────────────────┬─────────────────────┘
                                    │ (Native Promiscuous Sniffing)
                                    ▼
               ┌──────────────────────────────────────────┐
               │         Pcap4j Packet Producer           │
               └────────────────────┬─────────────────────┘
                                    │ (PacketData Object Stream)
                                    ▼
               ┌──────────────────────────────────────────┐
               │     Thread-Safe Detection Engine         │
               │  [SYN Scan | ICMP Flood | Risky Port]    │
               └──────────┬────────────────────┬──────────┘
                          │                    │
        (Async DB Store)  │                    │ (WebSocket Event)
                          ▼                    ▼
               ┌────────────────────┐┌────────────────────┐
               │  MySQL Database    ││ STOMP WS Broker    │
               │  (Alert Entities)  ││ (/topic/alerts)    │
               └────────────────────┘└─────────┬──────────┘
                                               │
                                               ▼
                               ┌──────────────────────────┐
                               │ React 18 Operations UI   │
                               └──────────────────────────┘
\`\`\`

### Data Pipeline Flow
1. **Packet Capture (Producer):** Native thread hooks into host NIC via Pcap4j/Npcap, wrapping raw byte streams into structured \`PacketData\` domain models.
2. **Detection Engine (Processor):** Evaluates \`PacketData\` across modular \`Detector\` implementations using rolling temporal windows and bitwise TCP flag inspection.
3. **Alert Broadcasting (Consumer):** Triggered \`AlertEvent\` objects are saved to MySQL asynchronously and published to \`/topic/alerts\`.
4. **Operations Dashboard (Presentation):** React frontend renders threat counters, temporal distribution charts, and filterable log feeds.

---

## 🛡️ Threat Detectors Implemented

| Detector Engine | Logic & Algorithm | Trigger Condition | Severity Level |
| --- | --- | --- | --- |
| **SYN Sweep Detector** | Stateful sliding temporal window tracking unique target ports per source IP. Bitwise flag check: \`tcpFlags == SYN\`. | > 15 unique ports in 10s window | \`HIGH\` / \`CRITICAL\` |
| **Stealth Scan Detector** | Inspects TCP control flag combinations for illegal states.<br>• **Null Scan:** No flags set (\`0x00\`).<br>• **Xmas Scan:** \`FIN\`, \`PSH\`, \`URG\` set (\`0x29\`). | Packet matches illegal TCP flag mask | \`CRITICAL\` |
| **ICMP Flood Detector** | Monitors rolling ICMP echo request frequencies per source IP. | > 50 ICMP packets in 10s window | \`HIGH\` |
| **Risky Port Detector** | Flags connection attempts targeting sensitive ports (22/SSH, 23/Telnet, 3389/RDP, 3306/MySQL). | Target port matches restricted list | \`MEDIUM\` / \`HIGH\` |
`,

  "pdf-editor": `# 📄 Advanced PDF Editor & Toolkit

> A modern, high-performance, **100% client-side** PDF manipulation suite built with React 19, Vite, Tailwind CSS, \`pdf-lib\`, and \`pdfjs-dist\`. Process, merge, split, reorder, rotate, compress, and edit PDF documents locally in your browser with complete privacy and zero server latency.

---

## 🏗️ Architecture & Processing Workflow

\`\`\`mermaid
graph TD
    A[User Selects / Drops PDF Files] --> B[DropZone & File Verification]
    B --> C[PDF.js Rendering Engine]
    C --> D[Generate Page Thumbnails & Metadata]
    
    D --> E{User Operations}
    E -->|Merge & Drag-Reorder| F[dnd-kit Drag Engine & pdf-lib Merger]
    E -->|Split & Extract| G[Range Parser & JSZip Exporter]
    E -->|Compress| H[Canvas Downsampler & Target Engine]
    E -->|Rotate / Annotate| I[Page Editor & Annotation Layer]

    F --> J[Client-Side File Export & Download]
    G --> J
    H --> J
    I --> J
\`\`\`

---

## ✨ Features & Engineering Highlights

- **🔒 100% Local & Secure (Privacy First):** All operations run entirely in the browser using WebAssembly & JavaScript PDF engines. Your sensitive documents never leave your machine.
- **🧩 PDF Merging & Reordering:** Combine multiple PDF documents into a single file with smooth drag-and-drop page reordering powered by \`@dnd-kit\`.
- **✂️ Advanced Splitting & Extraction:** Split PDFs into custom page ranges, fixed blocks, or individual pages. Export extracted pages directly or as a compressed \`.zip\` bundle using \`JSZip\`.
- **🗜️ Smart PDF Compression Engine:** Reduce file sizes using adaptive canvas downsampling, color space reduction, and target size estimation with Web Worker support.
- **⚡ Progressive Web App (PWA):** Installable desktop/mobile experience with offline access enabled by \`vite-plugin-pwa\`.
`,

  "lung-cancer-detection": `# 🫁 Multi-Model AI Lung Cancer Detection System

A medical-grade, full-stack decision support web platform designed for AI-assisted lung cancer detection from CT scans. Built with a **FastAPI + PyTorch** backend delivering multi-model inference and Grad-CAM explainability heatmaps, alongside a **React 18 + TypeScript** frontend adhering strictly to clinical UX and data safety standards.

---

## 🏗️ System Architecture

\`\`\`mermaid
flowchart TD
    A[User / Clinician] -->|Uploads CT Scan| B[React 18 + TypeScript Frontend]
    B -->|Mandatory Medical Disclaimer Check| C{Disclaimer Accepted?}
    C -- No --> D[Block Interface / Show Modal]
    C -- Yes --> E[POST /api/v1/predict]
    E --> F[FastAPI REST API]
    F -->|In-Memory Image Buffer| G[PyTorch Deep Learning Engine]
    G -->|Binary + Staging Classification| H[Inference Engine]
    G -->|Spatial Activation Mapping| I[Grad-CAM Heatmap Service]
    H --> J[SQLAlchemy DB Audit Log]
    I --> K[Prediction Response JSON]
    H --> K
    K --> L[Frontend Deterministic UI Matrix]
    L -->|SUCCESS| M[Show Image + Risk Badge + Heatmap]
    L -->|INCONCLUSIVE| N[Show Locked Guidance Text - No Risk Badge]
    L -->|MODEL_ERROR| O[Show Retry Guidance Error Boundary]
\`\`\`

---

## 🌟 Key Capabilities & Clinical Safety

- **Multi-Model Inference Pipeline:** Deep Learning models for binary risk classification (Benign / Malignant) and nodule risk staging (Low / Medium / High).
- **Explainable AI (XAI):** Integrated Grad-CAM spatial activation heatmaps overlaid onto CT scans, allowing medical professionals to inspect regions of interest.
- **Deterministic UI Matrix:** Every backend state (\`SUCCESS\`, \`INCONCLUSIVE\`, \`MODEL_ERROR\`, \`INPUT_INVALID\`) maps strictly to a single pre-defined clinical UI rendering.
- **Privacy-First Architecture:** Zero Protected Health Information (PHI) storage. CT scan images are processed in-memory and discarded immediately after prediction.
`,

  "authcore": `# 🔑 AuthCore — Universal Authentication Engine

The **AuthCore** engine is a deeply decoupled, plug-and-play authentication engine. It works for simple **single-role** apps or complex **multi-role, multi-tenant** platforms, and is designed to **integrate with external auth systems** (OAuth, SAML, custom IdPs) through a single, consistent API.

---

## 🏗️ Architecture & Core Philosophy

Core responsibilities are split into separate modular engines:

1. **Identity Engine:** Password hashing, registration, user lookup.
2. **Session Engine:** Session IDs, refresh tokens, rotation (anti-replay), expiry.
3. **Token Engine:** JWT sign/verify, opaque refresh and reset tokens.
4. **Claims Engine:** Map user/session/context to roles, permissions, tenant.
5. **Policy Engine:** Boolean evaluation for "can this user do this?".
6. **Password Reset:** Forgot-password flow with single-use consume tokens.

### Storage Adapter Pattern

The engine does **not** assume a fixed database. You inject a **Storage Adapter** implementing:
- **Identity:** \`createUser\`, \`findUserByIdentifier\`, \`findUserById\`, \`updatePassword\`
- **Sessions:** \`createSession\`, \`findSession\`, \`updateSessionToken\`, \`revokeSession\`

Adapters are provided for **Knex**, **PostgreSQL**, **SQLite**, and **Mock** (in-memory).
`,

  "dbt-project-wallet": `# 💳 DBT Project Wallet & Ledger Engine

A full-stack financial wallet application built with modular authentication and double-entry wallet engines.

---

## 🏗️ System Architecture

The application is built on a **Modular Dual-Engine Architecture** separating security/identity management from financial ledger operations:

\`\`\`text
+-------------------------------------------------------------------+
|                         React Frontend (Vite)                     |
|            Dashboard | Transactions | Profile | Navigation        |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                        Express Backend API                        |
|                                                                   |
|  +---------------------------+   +-----------------------------+  |
|  |        Auth Engine        |   |        Wallet Engine        |  |
|  |  - JWT Session/Rotation   |   |  - Double-Entry Ledger      |  |
|  |  - Password/Verification  |   |  - Idempotency Reservation |  |
|  |  - Security & Rate Limits |   |  - Balance Derivation (SUM) |  |
|  +---------------------------+   +-----------------------------+  |
|                |                                |                 |
|                v                                v                 |
|  +---------------------------+   +-----------------------------+  |
|  |   Auth Storage Adapters   |   |   Wallet Storage Adapter    |  |
|  | - KnexAuthAdapter (Knex)  |   | - MysqlWalletAdapter(MySQL) |  |
|  | - PostgresAuthAdapter(PG) |   +-----------------------------+  |
|  | - sqlite.js (SQLite)      |                                    |
|  | - mock.js (In-Memory)     |                                    |
|  +---------------------------+                                    |
+----------------|--------------------------------|-----------------+
                 v                                v
+-------------------------------------------------------------------+
|                     Database Persistence Layer                    |
|   MySQL 8+ (Active App)  |  PostgreSQL / SQLite (Supported Engine)|
|   (ACID Transactions, Row Locking, Idempotency & Audit Triggers)  |
+-------------------------------------------------------------------+
\`\`\`

### Key Architectural Highlights
- **Financial Data Integrity:** Utilizes \`transaction_refs\` for idempotency to prevent duplicate billing or double-spending.
- **Concurrency Control:** Implements SQL row-level locking (\`SELECT ... FOR UPDATE\`) during withdrawal and transfer workflows.
- **Database Audit Triggers:** Automatically records audit logs on ledger mutations for compliance and traceability.
`,
};

export function getProjectReadme(slug: string, dbLongDesc?: string | null): string {
  // If db text exists and is rich (>300 chars), return it
  if (dbLongDesc && dbLongDesc.trim().length > 300) {
    return dbLongDesc;
  }

  // Try reading from Proof of projects filesystem
  const folderName = FOLDER_MAP[slug];
  if (folderName) {
    try {
      const readmePath = path.join(process.cwd(), "Proof of projects", folderName, "README.md");
      if (fs.existsSync(readmePath)) {
        const content = fs.readFileSync(readmePath, "utf-8");
        if (content && content.length > 200) {
          return content;
        }
      }
    } catch (e) {
      // Fallback to static readmes
    }
  }

  // Fallback to static rich readmes
  return STATIC_READMES[slug] || dbLongDesc || "";
}

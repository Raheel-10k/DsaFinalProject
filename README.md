# EventMesh 🌐

### Smart Communication Infrastructure Optimizer for Event Management using Prim’s Algorithm

EventMesh is a production-style full-stack planning platform that designs the **minimum-cost communication network** across diverse event venues. Using **Prim’s Algorithm (Minimum Spanning Tree)**, it connects critical operational hubs—such as Main Stages, Control Trailers, Registration Desks, and Security Zones—while minimizing setup costs and maintaining topological connectivity.

---

## 📋 Table of Contents
1. [Project Objective](#-project-objective)
2. [Real Industry Use Case](#-real-industry-use-case)
3. [System Architecture Flow](#-system-architecture-flow)
4. [Tech Stack](#-tech-stack)
5. [Project Structure](#-project-structure)
6. [Java DSA Engine Implementation](#-java-dsa-engine-implementation)
7. [Node.js ↔ Java Integration](#-nodejs--java-integration)
8. [Database Abstraction Repository Layer](#-database-abstraction-repository-layer)
9. [API Documentation](#-api-documentation)
10. [Setup & Installation Guide](#-setup--installation-guide)
11. [Running the Application](#-running-the-application)

---

## 🎯 Project Objective
In temporary event operations, layout planning teams must deploy cabling and network transceivers. 
- **Goal**: Connect all key venue locations (vertices) with the minimum setup cost (minimum edge weights sum).
- **Solution**: Model the venue as an undirected weighted graph, validate connectivity, and run Prim's Algorithm to generate the Minimum Spanning Tree (MST).
- **Result**: Drastically reduces deployment complexity and expenditures (typically saving 45%–65% over full-mesh topologies).

---

## 💼 Real Industry Use Case
Temporary communication networks connect critical locations:
* **Main Stage** (HIGH Priority)
* **Control Room / Trailer** (HIGH Priority)
* **Registration / Entry Gates** (MEDIUM Priority)
* **Security Zones** (HIGH Priority)
* **Media Broadcast Centers** (MEDIUM Priority)
* **VIP Lounges** (LOW Priority)
* **Food Courts / Dining Areas** (LOW Priority)
* **Emergency Medical Stations** (HIGH Priority)

Each link has an associated cost depending on distance, medium (fiber/ethernet vs wireless transceivers), and bandwidth requirements.

---

## ⚙️ System Architecture Flow
```
[React Frontend] (React Flow Editor / Dashboard UI)
      │
      ▼ (Axios HTTP Calls)
[Node.js + Express API] (Controllers & Service Validations)
      │
      ├─► [JSON File Storage] (Read/Write data under /db)
      │
      ▼ (Subprocess Execution)
[Java DSA Engine] (Prim's Algorithm - Priority Queue O(E log V))
```

---

## 💻 Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, React Router v6, Axios, React Flow (v11), Lucide Icons
- **Backend**: Node.js, Express.js
- **DSA Engine**: Java (pure SDK modules - no external dependencies)
- **Database**: Extensible File-based JSON database (Repository abstraction allows seamless migration to MongoDB in the future).

---

## 📁 Project Structure
```
DsaMiniProject/
├── db/                     # Pseudo JSON Database
│   ├── config.json         # DB configuration (JSON vs MongoDB)
│   ├── events.json
│   ├── locations.json
│   ├── connections.json
│   └── reports.json
├── backend/                # Node.js Server
│   ├── server.js           # Server Entrypoint
│   ├── api/
│   │   ├── controllers/    # Express route logic
│   │   ├── routes/         # Router mounts
│   │   ├── services/       # Business logic & BFS validations
│   │   └── repositories/   # Base repository manager
│   │       └── json/       # JSON storage read/writes
│   ├── logic/
│   │   ├── java/           # Pure Java DSA code
│   │   │   ├── models/     # Graph, Node, Edge representations
│   │   │   ├── algorithms/ # Prim's algorithm
│   │   │   └── runner/     # Main class entrypoint
│   │   └── runner/         # Exec subprocess runner (optimizeRunner.js)
│   └── temp/               # Input/Output temp communication files
├── frontend/               # React client
│   ├── src/
│   │   ├── components/     # Layout headers, sidebars
│   │   ├── context/        # Theme state, active events context
│   │   ├── pages/          # Dashboard, designer, optimizer pages
│   │   ├── routes/         # Client router
│   │   └── services/       # Axios API declarations
└── README.md
```

---

## ☕ Java DSA Engine Implementation
The graph computation is completely executed in Java for raw algorithmic efficiency:
1. **`Node.java`**: Represents a venue location.
2. **`Edge.java`**: Represent a link with source, destination, and weight (setup cost).
3. **`Graph.java`**: Structures nodes and builds an undirected adjacency list.
4. **`PrimMST.java`**: Evaluates Minimum Spanning Tree:
   - Uses a Min-Priority Queue (`java.util.PriorityQueue`) to extract the cheapest candidate links.
   - Computes total cost and keeps track of visited locations in a `HashSet`.
   - Checks connectivity: if `visited.size() < nodes.size()`, flags graph as disconnected.
   - Algorithmic Time Complexity: **$O(E \log V)$**

---

## 🔄 Node.js ↔ Java Integration
The integration bypasses heavy overheads using temporary serialization channels:
- Node.js fetches active event nodes and connections.
- Writes coordinates and links to `backend/temp/input.json`.
- Spawns the Java subprocess compiler and runner:
  ```bash
  java -cp backend/logic/java/bin runner.OptimizerRunner
  ```
- The Java runner manually parses `input.json` using state-machine scanner logic, executes Prim's algorithm, and writes the MST data to `backend/temp/output.json`.
- Node.js reads the output JSON, computes comparative savings, and persists the generated summary in `reports.json` to be fetched by the frontend page.

---

## 💾 Database Abstraction Repository Layer
A Repository Manager handles decoupling backend logic from the filesystem.
- `repositoryManager.js` imports repositories dynamically based on `db/config.json`.
- Replacing `"db": "json"` with `"db": "mongo"` switches repositories cleanly.
- Controllers, services, Java sub-runners, and API routing schemas remain entirely unaffected during database migrations.

---

## 📡 API Documentation
Base URL: `http://localhost:5001/api`

### 1. Events
- **GET `/events`**: Lists all events, including location/connection sizes and report parameters.
- **POST `/events`**: Creates a new event setup draft.
  - *Payload*: `{"name": "...", "type": "...", "budget": 120000, "venue": "..."}`
- **GET `/events/:id`**: Returns details on an event including locations list and connections list.
- **DELETE `/events/:id`**: Cascading deletion of an event and all its associated nodes, links, and reports.

### 2. Layouts
- **POST `/events/:id/locations`**: Saves or updates location nodes.
  - *Payload*: `{"locations": [{"name": "Stage", "category": "Stage", "priority": "HIGH", "x": 120, "y": 200}]}`
- **POST `/events/:id/connections`**: Saves or updates connection edges.
  - *Payload*: `{"connections": [{"from": "node_1", "to": "node_2", "cost": 15000, "bandwidth": "1 Gbps", "distance": 80, "connectionType": "Wired"}]}`

### 3. Optimization & Analytics
- **POST `/events/:id/optimize`**: Executes Prim's Algorithm. Returns optimization costs difference.
- **GET `/events/:id/report`**: Fetches generated network design summary report.

---

## 🛠️ Setup & Installation Guide

### Prerequisites
- **Node.js**: v18+ (verified in v23.11.0)
- **Java SE Development Kit**: JDK 11+ (verified in JDK 20.0.2)

### 1. Download & Prepare Directories
Make sure all code is inside the designated folder: `/Users/raheel/Desktop/SEM6/DsaMiniProject`.

### 2. Install Backend Packages
```bash
cd backend
npm install
```

### 3. Install Frontend Packages
```bash
cd ../frontend
npm install --legacy-peer-deps
```

---

## 🚀 Running the Application

### 1. Compile Java Source Files
Before launching the server, compile the Java files to generate `.class` binaries (the Node runner will also attempt auto-compilation if missing):
```bash
cd /Users/raheel/Desktop/SEM6/DsaMiniProject
javac -d backend/logic/java/bin backend/logic/java/models/*.java backend/logic/java/algorithms/*.java backend/logic/java/runner/*.java
```

### 2. Start the Backend API Server
```bash
cd backend
npm start
```
*Backend runs at: `http://localhost:5001`*

### 3. Start the Frontend React Client
```bash
cd ../frontend
npm run dev
```
*Frontend runs at: `http://localhost:5173`*

Open `http://localhost:5173` in your browser. The application is seeded with 5 mock events ready to be designed, optimized, and reviewed!

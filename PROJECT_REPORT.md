# EventMesh: College Event Network Planner

## 1. Project Overview
**EventMesh** is a full-stack web application designed for the Data Structures & Algorithms (DSA) mini-project. It simulates the planning of a communication infrastructure across a college campus for events (like Tech Fests). By treating event locations as "Vertices" and potential cable pathways as "Edges", the system utilizes **Prim's Algorithm (Minimum Spanning Tree)** to determine the absolute most cost-effective way to connect all locations without creating redundant, money-wasting loop lines.

---

## 2. Assignment Questions & Core Concepts

### Q1. [Concept] Why is Prim's algorithm suited for connecting multi-room audiovisual setups on campus while minimizing cable line costs and avoiding loop lines?
Prim’s algorithm is fundamentally designed to find a **Minimum Spanning Tree (MST)** for a weighted undirected graph. In our context:
- **Spanning:** It guarantees every single room (vertex) is connected to the network.
- **Minimum:** It mathematically guarantees the lowest possible total cable cost (edge weights).
- **Tree:** A mathematical tree has exactly $V-1$ edges for $V$ vertices, meaning it inherently rejects cyclic pathways (loop lines), thus preventing signal interference and avoiding unnecessary hardware costs.

### Q2. [Design] What operational limits must be factored into connection weight definitions?
In EventMesh, the "Cost (₹)" field is an abstract weight. In the real world, this weight aggregates several operational limits:
- **Maximum Cable Lengths:** Longer cables cost more to purchase and install.
- **Signal Loss (Attenuation):** Extremely long runs might require expensive repeaters or amplifiers, dramatically spiking the "cost" of that specific edge.
- **Physical Barriers:** Routing a cable through a concrete wall or underground costs significantly more in labor than running it across an open lawn.

### Q3. [Logic] Step-by-step validation logic picking affordable cable pathways without creating loop lines.
The backend logic (`primsAlgorithm.js`) executes a Greedy approach:
1. It initializes a `visited` set with the first event location.
2. It evaluates all available cable pathways (edges).
3. **Loop Prevention (XOR Logic):** It strictly looks for edges where *exactly one end* is in the `visited` set. If both ends are visited, connecting them would create a loop, so the algorithm ignores it.
4. **Affordability:** Out of the valid edges, it selects the one with the lowest cost.
5. This process repeats until all locations are in the `visited` set. The application explicitly logs this step-by-step validation to the UI in the "Cost Optimization Report".

### Q4. [Scalability] If an outdoor venue space is appended late to an event design, how do you update MST results with minimal recalculation?
EventMesh is fully dynamic. If the Event Manager adds an outdoor venue late, they simply create a new location in the UI. The Network Engineer adds the potential cable weights connecting it to the existing network. 
Because Prim's Algorithm has a fast time complexity of $O(V^2)$ (or $O(E \log V)$ with a Min-Heap), recalculating the entire tree from scratch takes fractions of a millisecond. The user simply clicks "Run Prim's Optimization" again, and the backend dynamically re-computes the new MST instantly.

### Q5. [Deliverable] What layout plans and installation metrics should be featured inside a "Cost Optimization Report" to assist ground setup crews?
The EventMesh application generates a highly visual "Cost Optimization Report" featuring:
- **Installation Metrics:** Original Setup Cost, Optimized MST Cost, and Total Savings (in ₹ and %). This assists the budgeting team.
- **Layout Plans:** The "Selected Layout Plan" is a definitive list of the exact connections to be made (e.g., *Connect Main Stage to Food Court*). This acts as the blueprint for ground setup crews, telling them exactly where to run cables and which expensive connections to abandon.

---

## 3. Architecture & Communication (Frontend & Backend)

### Backend (Node.js & Express.js)
- **Role:** The brain of the operation. It hosts the RESTful API endpoints, manages authentication (JWT), interacts with the database (`database.json`), and executes the heavy DSA logic (`primsAlgorithm.js`).
- **Structure:** Follows MVC architecture (`controllers`, `models`, `routes`, `utils`).

### Frontend (React + Vite + Tailwind CSS)
- **Role:** The user-facing presentation layer. It handles routing, UI state, and user inputs. 
- **Communication:** The frontend communicates with the backend via a native wrapper over the `fetch` API (`src/utils/fetchApi.js`). 
  - It reads the target backend URL from the `.env` file (`VITE_API_BASE_URL`).
  - When the user logs in, the backend returns a JSON Web Token (JWT).
  - The `fetchApi` wrapper intercepts all subsequent HTTP requests and automatically injects this JWT into the `Authorization: Bearer <token>` header, ensuring secure communication.

---

## 4. User Profiles & UI/UX Journey

The application implements **Role-Based Access Control (RBAC)** to separate operational duties, just like in the real world.

### Journey 1: The Event Manager
The Event Manager handles high-level event logistics and physical locations.
1. **Registration:** Signs up selecting the "Event Manager" role.
2. **Dashboard:** Views all events. Clicks "Create Event" to spawn a new project (e.g., "College Tech Fest").
3. **Location Management:** Navigates into the event and defines the physical map by adding "Locations" (Vertices). For example: Main Stage, Food Court, Security Gate. They define *what* needs to be connected, but not *how*.

### Journey 2: The Network Engineer
The Network Engineer is the technical specialist who handles cabling, costs, and the actual DSA optimization.
1. **Registration:** Signs up selecting the "Network Engineer" role.
2. **Dashboard:** Sees the events created by the Event Managers. Instead of managing locations, they click "Optimize Network".
3. **Network Design:** They view all the locations. They use the form to add potential "Connections" (Edges) between locations, assigning a Cost (₹) to each based on cable lengths and physical barriers.
4. **Optimization Execution:** Once the potential mesh network is drawn, they click the prominent **"Run Prim's Optimization"** button.
5. **Report Analysis:** The UI dynamically renders the "Cost Optimization Report", revealing the step-by-step algorithm logic, the massive financial savings, and the final cable layout plan.

import json

# Pre-baked premium content dictionary to serve as instant rich educational representations
PRE_BAKED_TOPICS = {
    "tcp congestion control": {
        "title": "TCP Congestion Control",
        "description": "How the Transmission Control Protocol regulates flow to avoid network collapse.",
        "representations": {
            "Simulation": {
                "visual_density": 0.40,
                "interactivity": 0.95,
                "cognitive_load": 0.75,
                "difficulty": 0.70,
                "data": {
                    "instructions": "Simulate packet loss and watch the congestion window (CWND) adjust dynamically using Slow Start, Congestion Avoidance, and Fast Recovery.",
                    "interactive_elements": [
                        {"type": "slider", "label": "Transmission Speed (ms)", "min": 100, "max": 1000, "default": 300, "id": "speed"},
                        {"type": "button", "label": "Trigger Packet Drop", "action": "drop_packet", "id": "dropBtn"},
                        {"type": "button", "label": "Simulate Timeout", "action": "timeout", "id": "timeoutBtn"}
                    ],
                    "simulation_javascript": """
                        // Simulated state variables
                        let cwnd = 1;
                        let ssthresh = 16;
                        let mode = 'Slow Start'; // 'Slow Start', 'Congestion Avoidance', 'Fast Recovery'
                        let history = [];
                        
                        function step(event) {
                            if (event === 'drop_packet') {
                                ssthresh = Math.max(2, Math.floor(cwnd / 2));
                                cwnd = ssthresh;
                                mode = 'Fast Recovery';
                            } else if (event === 'timeout') {
                                ssthresh = Math.max(2, Math.floor(cwnd / 2));
                                cwnd = 1;
                                mode = 'Slow Start';
                            } else {
                                // Normal ACK received
                                if (mode === 'Slow Start') {
                                    cwnd = cwnd * 2;
                                    if (cwnd >= ssthresh) {
                                        mode = 'Congestion Avoidance';
                                    }
                                } else if (mode === 'Congestion Avoidance') {
                                    cwnd = cwnd + 1;
                                } else if (mode === 'Fast Recovery') {
                                    cwnd = ssthresh;
                                    mode = 'Congestion Avoidance';
                                }
                            }
                            if (cwnd > 40) cwnd = 40; // clamp limit
                            history.push(cwnd);
                            if (history.length > 20) history.shift();
                            return { cwnd, ssthresh, mode, history };
                        }
                    """
                }
            },
            "Visual": {
                "visual_density": 0.95,
                "interactivity": 0.20,
                "cognitive_load": 0.50,
                "difficulty": 0.50,
                "data": {
                    "image_url": None, # Generate image later if needed
                    "chart_type": "line",
                    "chart_data": [
                        {"step": 1, "cwnd": 1, "ssthresh": 16, "phase": "Slow Start"},
                        {"step": 2, "cwnd": 2, "ssthresh": 16, "phase": "Slow Start"},
                        {"step": 3, "cwnd": 4, "ssthresh": 16, "phase": "Slow Start"},
                        {"step": 4, "cwnd": 8, "ssthresh": 16, "phase": "Slow Start"},
                        {"step": 5, "cwnd": 16, "ssthresh": 16, "phase": "Slow Start"},
                        {"step": 6, "cwnd": 17, "ssthresh": 16, "phase": "Congestion Avoidance"},
                        {"step": 7, "cwnd": 18, "ssthresh": 16, "phase": "Congestion Avoidance"},
                        {"step": 8, "cwnd": 9, "ssthresh": 9, "phase": "Triple Duplicate ACKs (Fast Recovery)"},
                        {"step": 9, "cwnd": 10, "ssthresh": 9, "phase": "Congestion Avoidance"},
                        {"step": 10, "cwnd": 1, "ssthresh": 5, "phase": "Timeout (Slow Start)"}
                    ],
                    "diagram_markdown": """
                    ```mermaid
                    graph TD
                        A[Start Connection] --> B[Slow Start: CWND increases exponentially]
                        B --> C{CWND >= ssthresh?}
                        C -->|Yes| D[Congestion Avoidance: CWND increases linearly]
                        C -->|No| B
                        D --> E{Triple Duplicate ACK?}
                        D --> F{Timeout?}
                        E -->|Yes| G[Fast Recovery: ssthresh = CWND/2, CWND = ssthresh]
                        G --> D
                        F -->|Yes| H[Slow Start: ssthresh = CWND/2, CWND = 1]
                        H --> B
                    ```
                    """
                }
            },
            "Article": {
                "visual_density": 0.10,
                "interactivity": 0.10,
                "cognitive_load": 0.60,
                "difficulty": 0.45,
                "data": {
                    "markdown_content": """
# Understanding TCP Congestion Control

Transmission Control Protocol (TCP) uses dynamic feedback-based mechanisms to prevent routers and buffer-queues on internet paths from becoming overloaded. This process is called **Congestion Control**.

Without it, networks would suffer from **congestion collapse**, where routers drop packet after packet, and the retransmissions consume 100% of network resources without delivering actual data.

## Key Phases

### 1. Slow Start
At the beginning of a connection, TCP does not know the capacity of the network. It initializes the **Congestion Window (CWND)** to 1 (or 10) segments. For every ACK received, it doubles the window.
- **Growth Curve**: Exponential
- **Exit Condition**: CWND >= Slow Start Threshold (`ssthresh`) or packet loss.

### 2. Congestion Avoidance
Once the CWND reaches `ssthresh`, TCP slows down its expansion rate. Instead of doubling, it increases the CWND by 1 segment per round-trip time (RTT).
- **Growth Curve**: Linear
- **Exit Condition**: Packet loss.

### 3. Fast Retransmit & Fast Recovery
Instead of waiting for a retransmission timer to expire (which takes a long time), modern TCP monitors incoming ACKs. If it receives **3 duplicate ACKs**, it assumes a single packet was lost.
- It immediately retransmits the missing packet (**Fast Retransmit**).
- It sets `ssthresh = CWND / 2`.
- It sets `CWND = ssthresh` and enters **Congestion Avoidance** (**Fast Recovery**), skipping Slow Start.
                    """
                }
            },
            "Exercise": {
                "visual_density": 0.30,
                "interactivity": 0.85,
                "cognitive_load": 0.70,
                "difficulty": 0.65,
                "data": {
                    "scenario": "A TCP sender is operating with a congestion window (CWND) of 24 packets when a congestion event occurs. Assume ssthresh was initially 32 packets.",
                    "steps": [
                        {
                            "question": "If a timeout occurs (indicating severe packet loss), what will be the new values of ssthresh and CWND?",
                            "options": [
                                "ssthresh = 12, CWND = 1",
                                "ssthresh = 12, CWND = 12",
                                "ssthresh = 16, CWND = 1",
                                "ssthresh = 24, CWND = 24"
                            ],
                            "correct_answer": "ssthresh = 12, CWND = 1",
                            "explanation": "On a timeout event, TCP sets ssthresh to half of the current CWND (24 / 2 = 12) and drops the CWND back down to 1 packet to rebuild confidence slowly."
                        },
                        {
                            "question": "If instead, 3 duplicate ACKs are received, what will be the new CWND and phase?",
                            "options": [
                                "CWND = 1, Slow Start",
                                "CWND = 12, Fast Recovery / Congestion Avoidance",
                                "CWND = 24, Congestion Avoidance",
                                "CWND = 16, Slow Start"
                            ],
                            "correct_answer": "CWND = 12, Fast Recovery / Congestion Avoidance",
                            "explanation": "Triple duplicate ACKs indicate a light loss event. TCP enters Fast Recovery, sets ssthresh = CWND/2 (12), and starts CWND at ssthresh (12) instead of 1."
                        }
                    ]
                }
            },
            "Recall": {
                "visual_density": 0.15,
                "interactivity": 0.60,
                "cognitive_load": 0.50,
                "difficulty": 0.40,
                "data": {
                    "cards": [
                        {
                            "question": "What is the primary difference between slow start and congestion avoidance?",
                            "answer": "Slow start expands the congestion window (CWND) exponentially (doubling every RTT), while congestion avoidance expands it linearly (+1 segment per RTT)."
                        },
                        {
                            "question": "What does a Timeout signify compared to 3 Duplicate ACKs?",
                            "answer": "A Timeout suggests severe congestion where no packets or ACKs can make it through, resetting CWND to 1. Triple duplicate ACKs indicate that subsequent packets got through (triggering the ACKs), so congestion is moderate and CWND resets to half."
                        },
                        {
                            "question": "What is the Congestion Window (CWND)?",
                            "answer": "CWND is a sender-side limit on the total number of unacknowledged packets that can be outstanding on the network at any single time."
                        }
                    ]
                }
            },
            "MindMap": {
                "visual_density": 0.85,
                "interactivity": 0.40,
                "cognitive_load": 0.55,
                "difficulty": 0.40,
                "data": {
                    "root": "TCP Congestion Control",
                    "nodes": [
                        {"id": "c1", "label": "Slow Start", "parent": "root", "details": "Exponential window growth. Starts at CWND=1. Ends when CWND >= ssthresh."},
                        {"id": "c2", "label": "Congestion Avoidance", "parent": "root", "details": "Linear window growth (+1 per RTT). Standard state to explore network limits."},
                        {"id": "c3", "label": "Loss Events", "parent": "root", "details": "Signals from network representing packet drop."},
                        {"id": "c3_1", "label": "Timeout", "parent": "c3", "details": "Severe loss. CWND = 1, ssthresh = CWND/2, restart Slow Start."},
                        {"id": "c3_2", "label": "Triple Duplicate ACKs", "parent": "c3", "details": "Moderate loss. CWND = CWND/2, enter Fast Recovery."},
                        {"id": "c4", "label": "Key Parameters", "parent": "root", "details": "Dynamic network window tracking variables."},
                        {"id": "c4_1", "label": "CWND", "parent": "c4", "details": "Congestion Window. Limits outstanding packets sent."},
                        {"id": "c4_2", "label": "ssthresh", "parent": "c4", "details": "Slow Start Threshold. Toggles between slow start and congestion avoidance."}
                    ]
                }
            }
        }
    },
    "dijkstra's algorithm": {
        "title": "Dijkstra's Shortest Path Algorithm",
        "description": "A classic greedy algorithm to find the shortest path from a single source vertex to all other vertices in a weighted graph with non-negative edge weights.",
        "representations": {
            "Simulation": {
                "visual_density": 0.45,
                "interactivity": 0.95,
                "cognitive_load": 0.80,
                "difficulty": 0.65,
                "data": {
                    "instructions": "Execute Dijkstra step-by-step on a 4-node graph. Click 'Next Step' to see how the priority queue expands and distances are relaxed.",
                    "interactive_elements": [
                        {"type": "button", "label": "Reset Graph", "action": "reset", "id": "resetBtn"},
                        {"type": "button", "label": "Next Step (Relax)", "action": "relax", "id": "relaxBtn"}
                    ],
                    "simulation_javascript": """
                        let distances = {A: 0, B: Infinity, C: Infinity, D: Infinity};
                        let visited = [];
                        let steps = [
                            {node: 'A', relax: {B: 4, C: 1}},
                            {node: 'C', relax: {B: 2, D: 4}},
                            {node: 'B', relax: {D: 1}},
                            {node: 'D', relax: {}}
                        ];
                        let currentStep = 0;
                        function step(action) {
                            if (action === 'reset') {
                                distances = {A: 0, B: Infinity, C: Infinity, D: Infinity};
                                visited = [];
                                currentStep = 0;
                            } else if (currentStep < steps.length) {
                                let curr = steps[currentStep];
                                visited.push(curr.node);
                                for (let neighbor in curr.relax) {
                                    let newDist = distances[curr.node] + curr.relax[neighbor];
                                    if (newDist < distances[neighbor]) {
                                        distances[neighbor] = newDist;
                                    }
                                }
                                currentStep++;
                            }
                            return { distances, visited, currentStep, finished: currentStep >= steps.length };
                        }
                    """
                }
            },
            "Visual": {
                "visual_density": 0.90,
                "interactivity": 0.15,
                "cognitive_load": 0.50,
                "difficulty": 0.55,
                "data": {
                    "chart_type": "graph",
                    "nodes": [
                        {"id": "A", "label": "Source A", "val": 0},
                        {"id": "B", "label": "Node B", "val": 3},
                        {"id": "C", "label": "Node C", "val": 1},
                        {"id": "D", "label": "Node D", "val": 4}
                    ],
                    "edges": [
                        {"source": "A", "target": "B", "weight": 4},
                        {"source": "A", "target": "C", "weight": 1},
                        {"source": "C", "target": "B", "weight": 2},
                        {"source": "C", "target": "D", "weight": 4},
                        {"source": "B", "target": "D", "weight": 1}
                    ],
                    "diagram_markdown": """
                    ```mermaid
                    graph LR
                        A((A: 0)) -- 4 --> B((B: 3))
                        A -- 1 --> C((C: 1))
                        C -- 2 --> B
                        C -- 4 --> D((D: 4))
                        B -- 1 --> D
                    ```
                    Shortest paths are: A -> C (1), A -> C -> B (3), A -> C -> B -> D (4)
                    """
                }
            },
            "Article": {
                "visual_density": 0.05,
                "interactivity": 0.10,
                "cognitive_load": 0.65,
                "difficulty": 0.60,
                "data": {
                    "markdown_content": """
# Dijkstra's Shortest Path Algorithm

Dijkstra's algorithm resolves the single-source shortest path problem on a weighted, directed graph where edge weights are non-negative.

## Core Logic

The algorithm uses a **greedy strategy**: it maintains a set of visited vertices and at each step, selects the unvisited vertex with the minimum tentative distance.

### Step-by-Step Procedure

1. **Initialization**: Set the distance to the source node to `0` and to all other nodes to `Infinity`. Initialize an empty priority queue `Q` and insert the source.
2. **Relaxation Loop**: While `Q` is not empty:
   - Extract the node `u` with the smallest tentative distance.
   - Mark `u` as visited/settled.
   - For each unvisited neighbor `v` of `u`:
     - Compare distance `dist[v]` with `dist[u] + weight(u, v)`.
     - If `dist[u] + weight(u, v) < dist[v]`, update `dist[v] = dist[u] + weight(u, v)`.
     - Update `v` in the priority queue.

## Complexity
- Using a binary heap: $O((V + E) \log V)$
- Using a Fibonacci heap: $O(E + V \log V)$
                    """
                }
            },
            "Exercise": {
                "visual_density": 0.20,
                "interactivity": 0.80,
                "cognitive_load": 0.70,
                "difficulty": 0.60,
                "data": {
                    "scenario": "Consider a graph with nodes A, B, and C. Edges are A-B (weight 5), A-C (weight 1), and C-B (weight 2). Shortest path from A to B is evaluated.",
                    "steps": [
                        {
                            "question": "What is the final shortest distance from source A to node B?",
                            "options": [
                                "5 (directly via A-B)",
                                "3 (via A-C-B)",
                                "1 (via A-C)",
                                "Infinite"
                            ],
                            "correct_answer": "3 (via A-C-B)",
                            "explanation": "Evaluating distances: Direct is 5. Relaxing C gives dist[C]=1. Then relaxing C's edge to B gives dist[B] = dist[C] + weight(C,B) = 1 + 2 = 3. 3 is less than 5, so B is updated."
                        }
                    ]
                }
            },
            "Recall": {
                "visual_density": 0.10,
                "interactivity": 0.60,
                "cognitive_load": 0.50,
                "difficulty": 0.50,
                "data": {
                    "cards": [
                        {
                            "question": "Why does Dijkstra's algorithm fail on negative edge weights?",
                            "answer": "Dijkstra is greedy: once a node is marked 'visited', it assumes the shortest path to that node is fixed. A negative edge weight elsewhere in the graph could relax a distance further, breaking this assumption."
                        },
                        {
                            "question": "What data structure is used to optimize the extraction of the minimum distance node?",
                            "answer": "A Min-Priority Queue (such as a Binary Heap or Fibonacci Heap) is used to extract the next minimum node in logarithmic time."
                        }
                    ]
                }
            },
            "MindMap": {
                "visual_density": 0.80,
                "interactivity": 0.30,
                "cognitive_load": 0.50,
                "difficulty": 0.40,
                "data": {
                    "root": "Dijkstra's Algorithm",
                    "nodes": [
                        {"id": "d1", "label": "Objective", "parent": "root", "details": "Find shortest path from source vertex to all other vertices."},
                        {"id": "d2", "label": "Strategy", "parent": "root", "details": "Greedy approach. Minimum node explored at each step."},
                        {"id": "d3", "label": "Limitation", "parent": "root", "details": "Only operates correctly with non-negative edge weights."},
                        {"id": "d4", "label": "Key Step: Relaxing", "parent": "root", "details": "If dist[u] + w(u,v) < dist[v], then dist[v] = dist[u] + w(u,v)."}
                    ]
                }
            }
        }
    }
}

from app.ml.simulation_agent import simulation_agent

class ContentIntelligenceEngine:
    def __init__(self):
        pass

    def get_representations(self, topic: str, text: str = "") -> dict:
        """
        Retrieves pedagogical representations for a given topic.
        If the topic is in our pre-baked system (and no custom text is supplied), we serve the high-fidelity pre-baked versions.
        Otherwise, we use the SimulationGeneratorAgent to synthesize a dynamic custom representation.
        """
        normalized_topic = topic.strip().lower()
        if normalized_topic in PRE_BAKED_TOPICS and not text:
            data = PRE_BAKED_TOPICS[normalized_topic]
            # Ensure curated video links exist for pre-baked topics
            if "representations" in data and "Visual" in data["representations"]:
                visual_data = data["representations"]["Visual"]["data"]
                if normalized_topic == "tcp congestion control":
                    visual_data["youtube_embed_url"] = "https://www.youtube.com/embed/5W56tVfP_v8"
                elif normalized_topic == "dijkstra's algorithm":
                    visual_data["youtube_embed_url"] = "https://www.youtube.com/embed/XB4MIexjvY0"
            return data
            
        # Delegate to the SimulationGeneratorAgent for parsing and synthesis
        if not text:
            text = "TOPIC_ONLY"
            
        return simulation_agent.generate(topic, text)

content_intelligence = ContentIntelligenceEngine()

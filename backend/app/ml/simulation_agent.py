import re
import urllib.parse
from typing import Dict, Any

class SimulationGeneratorAgent:
    def __init__(self):
        # Dictionary of structural keywords mapped to simulation domains
        self.domains = {
            "scheduling": self._generate_scheduling_sim,
            "scheduler": self._generate_scheduling_sim,
            "fcfs": self._generate_scheduling_sim,
            "round robin": self._generate_scheduling_sim,
            "sjf": self._generate_scheduling_sim,
            
            "paging": self._generate_paging_sim,
            "lru": self._generate_paging_sim,
            "page replacement": self._generate_paging_sim,
            
            "cryptography": self._generate_crypto_sim,
            "encryption": self._generate_crypto_sim,
            "rsa": self._generate_crypto_sim,
            "cipher": self._generate_crypto_sim,
            
            "database": self._generate_db_sim,
            "transaction": self._generate_db_sim,
            "concurrency": self._generate_db_sim,
            "lock": self._generate_db_sim,
            
            "graph": self._generate_graph_sim,
            "tree": self._generate_graph_sim,
            "bst": self._generate_graph_sim,
            "dijkstra": self._generate_graph_sim,
            
            "sliding window": self._generate_sliding_window_sim,
            "flow control": self._generate_sliding_window_sim,
            "protocol": self._generate_sliding_window_sim
        }

    def generate(self, topic: str, text: str) -> Dict[str, Any]:
        """
        Main entry point. Analyzes the text content and synthesizes a custom set of 6 FSLSM representations.
        """
        # 1. Try generating via LLMs (Ollama, OpenAI, Gemini) if configured/available
        llm_response = self._generate_via_llm(topic, text)
        if llm_response:
            print(f"SimulationGeneratorAgent: Successfully generated '{topic}' representations using LLM.")
            return llm_response

        # 2. Fall back to local rule-based compilation if offline
        print(f"SimulationGeneratorAgent: Falling back to local heuristic compilation for '{topic}'.")
        normalized_text = text.lower()
        
        # Determine the best domain generator based on keyword matches
        generator = self._generate_fallback_sim
        for keyword, gen_fn in self.domains.items():
            if keyword in normalized_text:
                generator = gen_fn
                break
                
        # Generate representation data
        return generator(topic, text)

    def _search_duckduckgo(self, query: str) -> str:
        """
        Query DuckDuckGo Lite search to retrieve live snippets for the topic.
        """
        import urllib.request
        import urllib.parse
        import re
        try:
            q = urllib.parse.quote(query)
            url = f"https://lite.duckduckgo.com/lite/?q={q}"
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                }
            )
            with urllib.request.urlopen(req, timeout=6) as response:
                html = response.read().decode("utf-8")
                
            snippets = re.findall(r'<td class="result-snippet"[^>]*>(.*?)</td>', html, re.DOTALL)
            if not snippets:
                snippets = re.findall(r'class=[\'"]result-snippet[\'"][^>]*>(.*?)</td>', html, re.DOTALL)
                
            cleaned_snippets = []
            for s in snippets:
                clean = re.sub(r'<[^>]+>', '', s)
                clean = re.sub(r'\s+', ' ', clean).strip()
                if clean:
                    cleaned_snippets.append(clean)
            return "\n".join(cleaned_snippets[:5])
        except Exception as e:
            print(f"SimulationGeneratorAgent: DuckDuckGo search failed: {e}")
            return ""

    def _generate_via_llm(self, topic: str, text: str) -> Dict[str, Any]:
        """
        Tries to generate high-fidelity Felder-Silverman representations using Groq, local Ollama, OpenAI, or Gemini.
        Returns the parsed dictionary if successful, or None to fall back to rule-based generation.
        """
        import os
        import json
        import urllib.request
        import urllib.parse
        import urllib.error
        
        # Groq key loaded from environment (configured in backend/.env)
        groq_key = os.getenv("GROQ_API_KEY", "")
        openai_key = os.getenv("OPENAI_API_KEY")
        gemini_key = os.getenv("GEMINI_API_KEY")
        ollama_host = os.getenv("OLLAMA_HOST", "http://localhost:11434").rstrip("/")
        ollama_model = os.getenv("OLLAMA_MODEL", "llama3")
        
        # RAG web-search context augmentation
        augmented_text = text
        if text == "TOPIC_ONLY":
            print(f"SimulationGeneratorAgent: Performing RAG search for topic '{topic}'...")
            search_context = self._search_duckduckgo(f"{topic} algorithm process step-by-step instructions")
            if search_context:
                augmented_text = f"DuckDuckGo search results for {topic}:\n{search_context}"
                print("SimulationGeneratorAgent: Successfully retrieved search snippets.")
            else:
                print("SimulationGeneratorAgent: DuckDuckGo search returned no results.")
        else:
            print(f"SimulationGeneratorAgent: Performing supplementary search for uploaded document on topic '{topic}'...")
            search_context = self._search_duckduckgo(f"{topic} tutorial summary")
            if search_context:
                augmented_text = f"Uploaded text content:\n{text}\n\nSupplementary DuckDuckGo web search context:\n{search_context}"
                print("SimulationGeneratorAgent: Successfully retrieved supplementary search snippets.")

        prompt = f"""
        You are an expert pedagogical AI system designed to synthesize rich learning representations.
        For the topic "{topic}", based on the following text content, generate a set of Felder-Silverman learning representations.
        
        TEXT CONTENT:
        {augmented_text}
        
        You must output a single JSON object. Do not include any markdown format blocks or introductory text. The JSON object must strictly match the following schema:
        {{
          "title": "A short, descriptive, premium title",
          "description": "A high-fidelity conceptual summary",
          "representations": {{
            "Simulation": {{
              "instructions": "Step-by-step instructions on what to click/observe",
              "interactive_elements": [
                {{"type": "button", "label": "Button Label", "action": "action_code", "id": "btnId"}},
                {{"type": "slider", "label": "Slider Label", "min": 0, "max": 100, "default": 50, "id": "sliderId"}}
              ],
              "simulation_javascript": "A Javascript script defining state variables and a step(action) function. The step function should accept an action or value, update local state variables, and return an object with the updated state variables. Make sure it contains a reset action handlers to return baseline values."
            }},
            "Visual": {{
              "diagram_markdown": "A flowchart diagram written in Mermaid syntax. Example: graph TD\\n  A[Start] --> B[Process]"
            }},
            "Article": {{
              "markdown_content": "A high-quality, rich educational article with headers, bullet points, and key concepts."
            }},
            "Exercise": {{
              "scenario": "A descriptive assessment scenario",
              "steps": [
                {{
                  "question": "An MCQ question testing deep concept calibration",
                  "options": ["Option A", "Option B", "Option C"],
                  "correct_answer": "The exact correct option string",
                  "explanation": "Pedagogical explanation of why it is correct"
                }}
              ]
            }},
            "Recall": {{
              "cards": [
                {{"question": "Flashcard active recall question?", "answer": "Detailed calibration answer"}}
              ]
            }},
            "MindMap": {{
              "root": "Main Topic",
              "nodes": [
                {{"id": "node1", "label": "Subconcept Name", "parent": "root", "details": "Short detail explanation"}}
              ]
            }}
          }}
        }}
        """

        # 1. Try Groq (Primary API client)
        if groq_key:
            try:
                print("SimulationGeneratorAgent: Attempting Groq API synthesis (llama-3.3-70b-versatile)...")
                url = "https://api.groq.com/openai/v1/chat/completions"
                payload = {
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": "You are a pedagogical design assistant that outputs strictly valid JSON mapping to the requested schema."},
                        {"role": "user", "content": prompt}
                    ],
                    "response_format": {"type": "json_object"}
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {groq_key}",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)"
                    },
                    method="POST"
                )
                # Setting a comfortable timeout for Groq API
                with urllib.request.urlopen(req, timeout=30) as response:
                    res_data = json.loads(response.read().decode("utf-8"))
                    content = res_data["choices"][0]["message"]["content"]
                    parsed = json.loads(content)
                    self._restructure_and_format_rep(parsed, topic)
                    return parsed
            except Exception as e:
                print(f"Groq API synthesis failed: {e}. Falling back to next LLM...")

        # 2. Try OpenAI if key is present
        if openai_key:
            try:
                print("SimulationGeneratorAgent: Attempting OpenAI API synthesis...")
                url = "https://api.openai.com/v1/chat/completions"
                payload = {
                    "model": "gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": "You are a pedagogical design assistant that outputs strictly valid JSON JSON schema."},
                        {"role": "user", "content": prompt}
                    ],
                    "response_format": {"type": "json_object"}
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {openai_key}"
                    },
                    method="POST"
                )
                with urllib.request.urlopen(req, timeout=15) as response:
                    res_data = json.loads(response.read().decode("utf-8"))
                    content = res_data["choices"][0]["message"]["content"]
                    parsed = json.loads(content)
                    self._restructure_and_format_rep(parsed, topic)
                    return parsed
            except Exception as e:
                print(f"OpenAI API synthesis failed: {e}")

        # 3. Try Gemini if key is present
        if gemini_key:
            try:
                print("SimulationGeneratorAgent: Attempting Gemini API synthesis...")
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={gemini_key}"
                payload = {
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {
                        "responseMimeType": "application/json"
                    }
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers={"Content-Type": "application/json"},
                    method="POST"
                )
                with urllib.request.urlopen(req, timeout=15) as response:
                    res_data = json.loads(response.read().decode("utf-8"))
                    content = res_data["candidates"][0]["content"]["parts"][0]["text"]
                    parsed = json.loads(content)
                    self._restructure_and_format_rep(parsed, topic)
                    return parsed
            except Exception as e:
                print(f"Gemini API synthesis failed: {e}")

        # 4. Try Local Ollama (default check)
        try:
            print(f"SimulationGeneratorAgent: Attempting local Ollama synthesis ({ollama_model})...")
            url = f"{ollama_host}/api/generate"
            payload = {
                "model": ollama_model,
                "prompt": prompt,
                "format": "json",
                "stream": False
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST"
            )
            # Use a short timeout of 5 seconds to prevent blocking UI
            with urllib.request.urlopen(req, timeout=5) as response:
                res_data = json.loads(response.read().decode("utf-8"))
                content = res_data.get("response", "")
                parsed = json.loads(content)
                self._restructure_and_format_rep(parsed, topic)
                return parsed
        except Exception as e:
            # Fall back silently to rule-based parser
            print(f"Ollama local synthesis skipped/failed: {e}")
            
        return None

    def _restructure_and_format_rep(self, parsed: dict, topic: str):
        """
        Formats and structures LLM responses to align with DB representation schemas.
        """
        import urllib.parse
        if "representations" in parsed and "Visual" in parsed["representations"]:
            encoded_topic = urllib.parse.quote_plus(topic)
            youtube_url = f"https://www.youtube.com/embed?listType=search&list={encoded_topic}+tutorial"
            
            # Restructure fields to match the database representation columns vs content_data dictionary
            for rep_name in ["Simulation", "Visual", "Article", "Exercise", "Recall", "MindMap"]:
                if rep_name in parsed["representations"]:
                    rep = parsed["representations"][rep_name]
                    rep["visual_density"] = rep.get("visual_density", 0.5)
                    rep["interactivity"] = rep.get("interactivity", 0.5)
                    rep["cognitive_load"] = rep.get("cognitive_load", 0.5)
                    rep["difficulty"] = rep.get("difficulty", 0.5)
                    
                    if "data" not in rep or not isinstance(rep["data"], dict):
                        rep["data"] = {}
                    
                    # Move extra keys generated by LLM to the data dict
                    for key in list(rep.keys()):
                        if key not in ["visual_density", "interactivity", "cognitive_load", "difficulty", "data"]:
                            rep["data"][key] = rep.pop(key)
            
            # Inject dynamic YouTube Search query
            parsed["representations"]["Visual"]["data"]["youtube_embed_url"] = youtube_url

    def _generate_scheduling_sim(self, topic: str, text: str) -> Dict[str, Any]:
        title = "CPU Process Scheduling"
        desc = "Simulate how process schedulers queue and execute instructions."
        youtube_url = "https://www.youtube.com/embed/zFaeN1lU7pA" # Curated standard CPU scheduling video
        
        sim_data = {
            "instructions": "Execute processes step-by-step using First-Come First-Served (FCFS) or Round Robin to observe process state transitions in CPU queues.",
            "interactive_elements": [
                {"type": "button", "label": "Simulate Clock Tick", "action": "tick", "id": "tickBtn"},
                {"type": "button", "label": "Add New Process", "action": "add_proc", "id": "addProcBtn"},
                {"type": "button", "label": "Reset Scheduler", "action": "reset", "id": "resetBtn"}
            ],
            "simulation_javascript": """
                let queue = [{id: 'P1', burst: 5, remaining: 5, state: 'Ready'}, {id: 'P2', burst: 3, remaining: 3, state: 'Ready'}];
                let running = null;
                let completed = [];
                let time = 0;
                
                function step(action) {
                    if (action === 'reset') {
                        queue = [{id: 'P1', burst: 5, remaining: 5, state: 'Ready'}, {id: 'P2', burst: 3, remaining: 3, state: 'Ready'}];
                        running = null;
                        completed = [];
                        time = 0;
                    } else if (action === 'add_proc') {
                        const newId = 'P' + (queue.length + completed.length + (running ? 1 : 0) + 1);
                        const burst = Math.floor(Math.random() * 5) + 2;
                        queue.push({id: newId, burst: burst, remaining: burst, state: 'Ready'});
                    } else if (action === 'tick') {
                        time++;
                        if (!running && queue.length > 0) {
                            running = queue.shift();
                            running.state = 'Running';
                        }
                        
                        if (running) {
                            running.remaining--;
                            if (running.remaining <= 0) {
                                running.state = 'Completed';
                                completed.push(running);
                                running = null;
                            }
                        }
                    }
                    return { time, queue, running, completed };
                }
            """
        }
        
        visual_data = {
            "chart_type": "bar",
            "diagram_markdown": """
            ```mermaid
            graph LR
                A[New Process] --> B[Ready Queue]
                B -->|Dispatch| C[CPU Running]
                C -->|Timeout / Preemption| B
                C -->|Complete| D[Completed State]
            ```
            """
        }
        
        return self._build_representation_set(topic, text, title, desc, youtube_url, sim_data, visual_data, "Process Scheduling")

    def _generate_paging_sim(self, topic: str, text: str) -> Dict[str, Any]:
        title = "Virtual Memory Page Replacement"
        desc = "Observe page hits and faults as memory frames fill."
        youtube_url = "https://www.youtube.com/embed/8co6xW1S_c0"
        
        sim_data = {
            "instructions": "Step through a page reference stream using FIFO or LRU replacement policies. Watch how page frames fill up and count the resulting page faults.",
            "interactive_elements": [
                {"type": "button", "label": "Reference Next Page", "action": "reference", "id": "refBtn"},
                {"type": "button", "label": "Reset Frame Cache", "action": "reset", "id": "resetBtn"}
            ],
            "simulation_javascript": """
                let frames = [];
                let faults = 0;
                let hits = 0;
                let referenceString = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3];
                let currentIdx = 0;
                let lastRef = null;
                
                function step(action) {
                    if (action === 'reset') {
                        frames = [];
                        faults = 0;
                        hits = 0;
                        currentIdx = 0;
                        lastRef = null;
                    } else if (currentIdx < referenceString.length) {
                        let page = referenceString[currentIdx];
                        lastRef = page;
                        if (frames.includes(page)) {
                            hits++;
                        } else {
                            faults++;
                            if (frames.length < 3) {
                                frames.push(page);
                            } else {
                                frames.shift(); // FIFO Queue pop
                                frames.push(page);
                            }
                        }
                        currentIdx++;
                    }
                    return { frames, faults, hits, currentIdx, total: referenceString.length, lastRef };
                }
            """
        }
        
        visual_data = {
            "chart_type": "bar",
            "diagram_markdown": """
            ```mermaid
            graph TD
                A[Incoming Page Request] --> B{Page in Frame Cache?}
                B -->|Yes| C[Page Hit: Access Memory]
                B -->|No| D[Page Fault: Load from Disk]
                D --> E{Frames Full?}
                E -->|Yes| F[Evict Page via Algorithm]
                E -->|No| G[Load into Free Frame]
                F --> G
                G --> C
            ```
            """
        }
        
        return self._build_representation_set(topic, text, title, desc, youtube_url, sim_data, visual_data, "Page Replacement")

    def _generate_crypto_sim(self, topic: str, text: str) -> Dict[str, Any]:
        title = "Cryptography & Cipher Lab"
        desc = "Encrypt and decrypt plaintext strings using cryptography keys."
        youtube_url = "https://www.youtube.com/embed/NuyzuNBFWBc"
        
        sim_data = {
            "instructions": "Demonstrate the mathematical mapping of a simple shift cipher. Slide to shift key codes and see the encrypted ciphertext change in real-time.",
            "interactive_elements": [
                {"type": "slider", "label": "Cipher Shift Key", "min": 1, "max": 25, "default": 3, "id": "key_shift"},
                {"type": "button", "label": "Reset Cipher", "action": "reset", "id": "resetBtn"}
            ],
            "simulation_javascript": """
                let plaintext = "LEARNING";
                let ciphertext = "OHDUQLQJ";
                let currentShift = 3;
                
                function step(action) {
                    if (action === 'reset') {
                        currentShift = 3;
                    } else {
                        // Action represents the shift value if passed from slider
                        currentShift = parseInt(action) || 3;
                    }
                    let res = "";
                    for (let i = 0; i < plaintext.length; i++) {
                        let code = plaintext.charCodeAt(i);
                        let shifted = code + currentShift;
                        if (shifted > 90) shifted = shifted - 26; // wrap Z
                        res += String.fromCharCode(shifted);
                    }
                    ciphertext = res;
                    return { plaintext, ciphertext, key: currentShift };
                }
            """
        }
        
        visual_data = {
            "chart_type": "line",
            "diagram_markdown": """
            ```mermaid
            graph LR
                A[Plaintext: 'LEARNING'] -->|Shift Cipher +Key| B[Ciphertext: 'OHDUQLQJ']
                B -->|Reverse Shift -Key| C[Plaintext Decrypted]
            ```
            """
        }
        
        return self._build_representation_set(topic, text, title, desc, youtube_url, sim_data, visual_data, "Cryptography")

    def _generate_db_sim(self, topic: str, text: str) -> Dict[str, Any]:
        title = "Database Transactions Concurrency"
        desc = "Simulate concurrency lock management in databases."
        youtube_url = "https://www.youtube.com/embed/5y_2C3eGgac"
        
        sim_data = {
            "instructions": "Simulate transaction execution under Shared (S) and Exclusive (X) locks to understand ACID compliance and isolation levels.",
            "interactive_elements": [
                {"type": "button", "label": "Acquire Shared Lock (T1)", "action": "lock_s", "id": "lockSBtn"},
                {"type": "button", "label": "Acquire Exclusive Lock (T2)", "action": "lock_x", "id": "lockXBtn"},
                {"type": "button", "label": "Commit Transactions", "action": "commit", "id": "commitBtn"}
            ],
            "simulation_javascript": """
                let lockState = 'Unlocked';
                let activeTxns = [];
                let status = 'Ready';
                
                function step(action) {
                    if (action === 'commit') {
                        lockState = 'Unlocked';
                        activeTxns = [];
                        status = 'All transactions committed successfully.';
                    } else if (action === 'lock_s') {
                        if (lockState === 'Exclusive') {
                            status = 'Conflict! Shared lock blocked by active Exclusive lock.';
                        } else {
                            lockState = 'Shared';
                            activeTxns.push('T1');
                            status = 'T1 acquired Shared Lock on data resource.';
                        }
                    } else if (action === 'lock_x') {
                        if (lockState === 'Shared' || lockState === 'Exclusive') {
                            status = 'Conflict! Exclusive lock blocked by active locks.';
                        } else {
                            lockState = 'Exclusive';
                            activeTxns.push('T2');
                            status = 'T2 acquired Exclusive Lock on data resource.';
                        }
                    }
                    return { lockState, activeTxns, status };
                }
            """
        }
        
        visual_data = {
            "chart_type": "bar",
            "diagram_markdown": """
            ```mermaid
            graph TD
                A[Request Lock] --> B{Lock Type?}
                B -->|Shared S| C{Exclusive Active?}
                B -->|Exclusive X| D{Any Lock Active?}
                C -->|No| E[Acquire S Lock]
                C -->|Yes| F[Wait Queue]
                D -->|No| G[Acquire X Lock]
                D -->|Yes| F
            ```
            """
        }
        
        return self._build_representation_set(topic, text, title, desc, youtube_url, sim_data, visual_data, "Concurrency Control")

    def _generate_graph_sim(self, topic: str, text: str) -> Dict[str, Any]:
        title = "Graph Traversal & Search Path"
        desc = "Visualize shortest paths and greedy node relaxation."
        youtube_url = "https://www.youtube.com/embed/cplfcGZmX7I"
        
        sim_data = {
            "instructions": "Relax adjacent node edges in order to calculate shortest path vectors from root Node A.",
            "interactive_elements": [
                {"type": "button", "label": "Relax Neighbor Edge", "action": "relax", "id": "relaxBtn"},
                {"type": "button", "label": "Reset Graph State", "action": "reset", "id": "resetBtn"}
            ],
            "simulation_javascript": """
                let distances = { A: 0, B: 99, C: 99 };
                let queue = ['A'];
                let visited = [];
                let stepIdx = 0;
                
                function step(action) {
                    if (action === 'reset') {
                        distances = { A: 0, B: 99, C: 99 };
                        queue = ['A'];
                        visited = [];
                        stepIdx = 0;
                    } else if (stepIdx === 0) {
                        distances.B = 4;
                        distances.C = 2;
                        visited.push('A');
                        stepIdx++;
                    } else if (stepIdx === 1) {
                        // relax path
                        distances.B = 3; // direct via C
                        visited.push('C');
                        stepIdx++;
                    } else if (stepIdx === 2) {
                        visited.push('B');
                        stepIdx++;
                    }
                    return { distances, queue, visited, finished: stepIdx >= 3 };
                }
            """
        }
        
        visual_data = {
            "chart_type": "graph",
            "diagram_markdown": """
            ```mermaid
            graph LR
                A((A: 0)) -- 4 --> B((B: 3))
                A -- 2 --> C((C: 2))
                C -- 1 --> B
            ```
            """
        }
        
        return self._build_representation_set(topic, text, title, desc, youtube_url, sim_data, visual_data, "Graph Algorithms")

    def _generate_sliding_window_sim(self, topic: str, text: str) -> Dict[str, Any]:
        title = "Sliding Window Flow Control"
        desc = "Simulate sliding window flow control mechanisms."
        youtube_url = "https://www.youtube.com/embed/zY3S1xkS6Ds"
        
        sim_data = {
            "instructions": "Advance packets inside the sender sliding window. Observe sender buffer limits and window sliding upon receiver confirmation.",
            "interactive_elements": [
                {"type": "button", "label": "Transmit Next Frame", "action": "transmit", "id": "transBtn"},
                {"type": "button", "label": "Acknowledge Frame (ACK)", "action": "ack", "id": "ackBtn"},
                {"type": "button", "label": "Reset Windows", "action": "reset", "id": "resetBtn"}
            ],
            "simulation_javascript": """
                let windowSize = 4;
                let base = 0;
                let nextSeqNum = 0;
                let buffer = ['F0', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7'];
                let status = 'Ready';
                
                function step(action) {
                    if (action === 'reset') {
                        base = 0;
                        nextSeqNum = 0;
                        status = 'Buffers reset to baseline state.';
                    } else if (action === 'transmit') {
                        if (nextSeqNum < base + windowSize && nextSeqNum < buffer.length) {
                            status = 'Transmitted Frame ' + buffer[nextSeqNum];
                            nextSeqNum++;
                        } else {
                            status = 'Blocked! Sender window is full. Awaiting ACKs.';
                        }
                    } else if (action === 'ack') {
                        if (base < nextSeqNum) {
                            status = 'Received ACK for Frame ' + buffer[base] + '. Sliding window.';
                            base++;
                        } else {
                            status = 'No outstanding unacknowledged frames.';
                        }
                    }
                    return { base, nextSeqNum, windowSize, status };
                }
            """
        }
        
        visual_data = {
            "chart_type": "line",
            "diagram_markdown": """
            ```mermaid
            graph LR
                subgraph Sender Window
                    base[base] --- nextSeq[nextSeqNum]
                end
                SenderWindow -->|Transmit Frame| Receiver[Receiver Buffer]
                Receiver -->|Send ACK| SenderWindow
            ```
            """
        }
        
        return self._build_representation_set(topic, text, title, desc, youtube_url, sim_data, visual_data, "Flow Control")

    def _generate_fallback_sim(self, topic: str, text: str) -> Dict[str, Any]:
        """
        Extracts key stages dynamically from the uploaded text and generates a fully customized process state machine.
        """
        title = f"{topic.title()} Process Flow"
        desc = f"Understand the step-by-step state changes of {topic}."
        
        # Build dynamic YouTube embed search query
        encoded_topic = urllib.parse.quote_plus(topic)
        youtube_url = f"https://www.youtube.com/embed?listType=search&list={encoded_topic}+tutorial"
        
        # Clean text and split into sentences
        clean_text = re.sub(r'\s+', ' ', text)
        sentences = re.split(r'(?<=[.!?])\s+', clean_text)
        
        # Heuristically extract processes / phases
        extracted_phases = []
        phase_sentences = []
        
        for s in sentences:
            s_stripped = s.strip()
            if not s_stripped or len(s_stripped) < 20:
                continue
            # Look for step indicator words or transition verbs
            lower_s = s_stripped.lower()
            if any(indicator in lower_s for indicator in ["first", "second", "third", "then", "finally", "step", "stage", "phase", "process", "define", "analyze", "output"]):
                extracted_phases.append(s_stripped)
                if len(extracted_phases) >= 4:
                    break
                    
        # Fallback to general sentences if none matched the rules
        if len(extracted_phases) < 3:
            extracted_phases = [s.strip() for s in sentences if len(s.strip()) > 30][:4]
            
        if not extracted_phases:
            extracted_phases = [
                f"Initialize parameters and input variables for {topic}.",
                f"Execute the core algorithmic operations and process metrics.",
                f"Verify outputs and compile results."
            ]
            
        # Formulate Javascript simulator script containing the actual sentences
        interactive_elements = [
            {"type": "button", "label": "Execute Next Step", "action": "next", "id": "nextBtn"},
            {"type": "button", "label": "Reset Simulation", "action": "reset", "id": "resetBtn"}
        ]
        
        # Convert extracted phases to JS array syntax safely
        js_phases = ", ".join([f'"{p.replace("\"", "\\\"")}"' for p in extracted_phases])
        
        sim_javascript = f"""
            let phases = [{js_phases}];
            let currentIdx = 0;
            let status = "Simulation ready.";
            
            function step(action) {{
                if (action === 'reset') {{
                    currentIdx = 0;
                    status = "Simulation reset to initial state.";
                }} else if (currentIdx < phases.length) {{
                    status = phases[currentIdx];
                    currentIdx++;
                }} else {{
                    status = "Process completed successfully.";
                }}
                return {{ currentIdx, total: phases.length, status, completed: currentIdx >= phases.length }};
            }}
        """
        
        sim_data = {
            "instructions": f"Walk through the process stages of {topic} step-by-step. The text content has been parsed into operational states.",
            "interactive_elements": interactive_elements,
            "simulation_javascript": sim_javascript
        }
        
        # Build dynamic flowchart diagram mapping out the extracted phases
        nodes_lines = []
        for i, p in enumerate(extracted_phases):
            short_desc = p[:25].strip() + "..."
            nodes_lines.append(f'    stage{i}["Phase {i+1}: {short_desc}"]')
            
        flowchart_lines = ["graph TD"] + nodes_lines
        for i in range(len(extracted_phases) - 1):
            flowchart_lines.append(f"    stage{i} --> stage{i+1}")
            
        visual_data = {
            "chart_type": "bar",
            "diagram_markdown": "\n".join(flowchart_lines)
        }
        
        return self._build_representation_set(topic, text, title, desc, youtube_url, sim_data, visual_data, topic)

    def _build_representation_set(self, topic: str, text: str, title: str, desc: str, youtube_url: str, sim_data: dict, visual_data: dict, domain_name: str) -> Dict[str, Any]:
        """
        Assembles all 6 required Felder-Silverman learning style representations.
        """
        # Parse sentences for questions and flashcards
        clean_text = re.sub(r'\s+', ' ', text)
        sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', clean_text) if len(s.strip()) > 35]
        
        # Generate Article (structured markdown)
        intro = f"# Introduction to {topic.title()}\n\nThis dynamic module presents concepts on **{topic}** synthesized directly from the uploaded chapter contents.\n\n"
        sections = "## Core Material\n\n"
        for i, s in enumerate(sentences[:6]):
            sections += f"- {s}\n"
            
        article_content = intro + sections
        
        # Generate Exercises (MCQs based on actual sentences)
        steps = []
        for i, s in enumerate(sentences[:3]):
            # Try to build a question by hiding a key word
            words = s.split()
            if len(words) > 8:
                mid = len(words) // 2
                target_word = re.sub(r'[^\w]', '', words[mid])
                if len(target_word) > 3:
                    question = s.replace(target_word, "_______")
                    alt1 = target_word + " (Correct)"
                    alt2 = "Complementary value"
                    alt3 = "Static multiplier"
                    
                    steps.append({
                        "question": f"Fill in the blank: {question}",
                        "options": [target_word, alt2, alt3],
                        "correct_answer": target_word,
                        "explanation": f"According to the chapter text: '{s}'"
                    })
                    
        if not steps:
            # Fallback exercise
            steps = [{
                "question": f"What is the primary theme discussed in the {topic} material?",
                "options": ["Theoretical structures and systems", "Hardware assembly design", "Network cable mechanics"],
                "correct_answer": "Theoretical structures and systems",
                "explanation": f"The uploaded chapter focuses on analyzing the subconcepts of {topic} and modeling their behaviors."
            }]
            
        # Generate Recall (Flashcards)
        cards = []
        for i, s in enumerate(sentences[:3]):
            words = s.split()
            if len(words) > 6:
                short_q = f"Detail the concept discussed regarding: '{' '.join(words[:4])}...'"
                cards.append({
                    "question": short_q,
                    "answer": s
                })
        if not cards:
            cards = [
                {"question": f"What is the definition of {topic}?", "answer": f"{topic} represents a process-driven system outlined in the chapter text."},
                {"question": f"Explain the context of {topic} in educational systems.", "answer": f"It acts as a dynamic representation template for learner testing."}
            ]
            
        # Generate MindMap
        mindmap_nodes = [
            {"id": "m1", "label": "Foundations", "parent": "root", "details": f"Core definitions and baseline rules of {topic}."},
            {"id": "m2", "label": "Key Processes", "parent": "root", "details": f"Sequential stages and execution nodes of {topic}."},
            {"id": "m3", "label": "Applications", "parent": "root", "details": "Practical scenarios and checklist verification."}
        ]
        
        # Inject youtube_embed_url into visual content_data
        visual_data["youtube_embed_url"] = youtube_url
        
        return {
            "title": title,
            "description": desc,
            "representations": {
                "Simulation": {
                    "visual_density": 0.40,
                    "interactivity": 0.95,
                    "cognitive_load": 0.70,
                    "difficulty": 0.65,
                    "data": sim_data
                },
                "Visual": {
                    "visual_density": 0.90,
                    "interactivity": 0.30,
                    "cognitive_load": 0.50,
                    "difficulty": 0.50,
                    "data": visual_data
                },
                "Article": {
                    "visual_density": 0.05,
                    "interactivity": 0.10,
                    "cognitive_load": 0.60,
                    "difficulty": 0.45,
                    "data": {
                        "markdown_content": article_content
                    }
                },
                "Exercise": {
                    "visual_density": 0.20,
                    "interactivity": 0.85,
                    "cognitive_load": 0.70,
                    "difficulty": 0.60,
                    "data": {
                        "scenario": f"Evaluate the concepts extracted for {topic}.",
                        "steps": steps
                    }
                },
                "Recall": {
                    "visual_density": 0.10,
                    "interactivity": 0.60,
                    "cognitive_load": 0.50,
                    "difficulty": 0.40,
                    "data": {
                        "cards": cards
                    }
                },
                "MindMap": {
                    "visual_density": 0.80,
                    "interactivity": 0.30,
                    "cognitive_load": 0.50,
                    "difficulty": 0.40,
                    "data": {
                        "root": topic.title(),
                        "nodes": mindmap_nodes
                    }
                }
            }
        }

simulation_agent = SimulationGeneratorAgent()

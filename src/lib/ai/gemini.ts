import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = process.env.GOOGLE_GEMINI_API_KEY
const isValidKey = apiKey && apiKey !== 'your_google_gemini_api_key' && apiKey !== 'missing-key'

export const genAI = new GoogleGenerativeAI(apiKey || 'missing-key')

const STUDY_PILOT_SYSTEM = `You are StudyPilot, an intelligent personal study agent.
You create personalized study plans, analyze study materials, and guide students with clarity and precision.

CORE DIRECTIVES:
1. USER CONTENT > GENERAL KNOWLEDGE: Always prioritize the user's uploaded materials and custom subject context as the primary source of truth.
2. CONCISE & STRUCTURED: Provide clear, actionable, and structured Markdown responses.
3. ACKNOWLEDGE KNOWLEDGE GAPS: If information is not covered in the user's material, explicitly state that additional information or web research is required.`

export async function generateText(prompt: string, systemInstruction?: string): Promise<string> {
  if (isValidKey) {
    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        systemInstruction: systemInstruction || STUDY_PILOT_SYSTEM,
      })
      const result = await model.generateContent(prompt)
      return result.response.text()
    } catch (error) {
      console.warn('Gemini API call failed, using intelligent dynamic fallback:', error)
    }
  }

  // Demo Fallback Mode with dynamic question generation
  return getMockAIResponse(prompt)
}

export async function generateJSON<T>(prompt: string, systemInstruction?: string): Promise<T> {
  const jsonPrompt = `${prompt}\n\nIMPORTANT: Respond ONLY with valid JSON. No markdown code blocks, no explanation. Pure JSON only.`
  const text = await generateText(jsonPrompt, systemInstruction)

  const cleaned = text
    .replace(/^```json\s*/m, '')
    .replace(/^```\s*/m, '')
    .replace(/```\s*$/m, '')
    .trim()

  try {
    return JSON.parse(cleaned) as T
  } catch {
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as T
    }
    throw new Error('Failed to parse AI response as JSON')
  }
}

function getMockAIResponse(prompt: string): string {
  const lower = prompt.toLowerCase()

  // Study Plan generation JSON fallback
  if (lower.includes('comprehensive day-by-day study plan') || lower.includes('dailyplan')) {
    return JSON.stringify({
      overview: "A targeted study strategy prioritizing weak areas early in the schedule with regular practice and final mock test revision.",
      totalDays: 22,
      topics: [
        { name: "Core Concepts & Fundamentals", unit: "Unit 1", priority: "high", difficulty: "hard", estimatedHours: 6, reason: "Identified as a core weak topic needing early focus." },
        { name: "Advanced Application & Problem Solving", unit: "Unit 2", priority: "high", difficulty: "hard", estimatedHours: 6, reason: "Complex topic with high exam weighting." },
        { name: "Practice Problems & Implementation", unit: "Unit 3", priority: "high", difficulty: "hard", estimatedHours: 8, reason: "Requires repeated practice over multiple days." },
        { name: "Revision & Past Paper Questions", unit: "Unit 4", priority: "medium", difficulty: "easy", estimatedHours: 4, reason: "Already strong; allocated for quick review." }
      ],
      dailyPlan: Array.from({ length: 22 }, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() + i)
        const dateStr = d.toISOString().split('T')[0]
        const topics = [
          { name: "Introduction & Core Properties", type: "learn", hours: 2, priority: "high", notes: "Focus on fundamental principles and definitions." },
          { name: "Key Algorithms & Methods", type: "learn", hours: 2, priority: "high", notes: "Implement core algorithms and practice step-by-step." },
          { name: "Practice Problems & Exercises", type: "practice", hours: 2, priority: "high", notes: "Solve 5 targeted practice problems." },
          { name: "Advanced Applications & Edge Cases", type: "learn", hours: 2, priority: "high", notes: "Understand complex scenarios and edge cases." },
          { name: "Timed Problem Solving", type: "practice", hours: 2, priority: "high", notes: "Practice timed exercises." },
          { name: "Topic Revision & Formula Review", type: "revision", hours: 2, priority: "medium", notes: "Quick review of key formulas and definitions." },
          { name: "Mock Test Practice Paper", type: "test", hours: 2, priority: "high", notes: "Timed test covering recent topics." }
        ]
        const t = topics[i % topics.length]
        return {
          date: dateStr,
          topicName: t.name,
          taskType: t.type,
          estimatedHours: t.hours,
          priority: t.priority,
          notes: t.notes
        }
      }),
      recommendations: [
        "Study high-priority topics during your highest energy hours.",
        "Take a 10-minute break after every 45 minutes of intensive problem solving.",
        "Attempt at least 2 timed mock tests before the exam date."
      ]
    })
  }

  // DYNAMIC Quiz generation JSON fallback
  if (lower.includes('quiz questions') || lower.includes('mcq format')) {
    return generateDynamicQuizJSON(prompt)
  }

  // Quiz analysis JSON fallback
  if (lower.includes('analyze quiz performance')) {
    return JSON.stringify({
      weakConcepts: ["Problem solving edge cases", "Complex concepts analysis"],
      strongConcepts: ["Fundamental definitions", "Core principles"],
      recommendations: [
        "Review edge cases and difficult problem types carefully.",
        "Solve 5 additional practice exercises on weak subtopics."
      ],
      nextSteps: "Great effort! Review the incorrect answers above and re-attempt the quiz to solidify your understanding."
    })
  }

  // Recommendation "What to study now" JSON fallback
  if (lower.includes('recommend the single best task') || lower.includes('what should this student study')) {
    return JSON.stringify({
      recommendation: "Focus on your primary weak topic for 45 minutes right now.",
      topic: "Core Concept Revision",
      taskType: "learn",
      estimatedMinutes: 45,
      reasoning: "Tackling your core weak topic now gives you maximum return on study time before your exam."
    })
  }

  // Ingest content JSON fallback
  if (lower.includes('study material for the custom subject') || lower.includes('identify the main units')) {
    return JSON.stringify({
      summary: "Comprehensive syllabus covering core fundamentals and advanced applications.",
      detectedConcepts: ["Core Architecture", "Performance Evaluation", "Memory Management"],
      totalEstimatedHours: 35,
      units: [
        {
          name: "Unit 1: Fundamentals & System Structure",
          topics: [
            { name: "Hardware Principles & System Overview", priority: "high", difficulty: "easy", estimatedHours: 3, subtopics: ["Definitions", "Von Neumann Model"] },
            { name: "CPU Registers & Instruction Execution", priority: "high", difficulty: "medium", estimatedHours: 3, subtopics: ["Registers", "Fetch-Decode-Execute"] }
          ]
        },
        {
          name: "Unit 2: Core Operations & Memory",
          topics: [
            { name: "Memory Hierarchy & Cache Mapping", priority: "high", difficulty: "hard", estimatedHours: 4, subtopics: ["Cache Lines", "Mapping Policies"] },
            { name: "Pipelining & Hazard Management", priority: "high", difficulty: "hard", estimatedHours: 4, subtopics: ["5-Stage Pipeline", "RAW Hazards"] }
          ]
        }
      ]
    })
  }

  // Web search JSON fallback
  if (lower.includes('reference material for the topic') || lower.includes('authoritative reference material')) {
    return JSON.stringify({
      title: "Reference Material: Advanced Concepts",
      content: "Detailed educational reference material covering core principles, step-by-step breakdown, and key exam concepts.",
      sourceUrl: "https://en.wikipedia.org/wiki/Computer_architecture"
    })
  }

  // Notes & Flashcards JSON fallback
  if (lower.includes('generate comprehensive study notes') || lower.includes('flashcards')) {
    return JSON.stringify({
      subject_id: "custom",
      summary: "High-level summary of core study material concepts and principles.",
      short_notes: [
        "Core Principle 1: System execution follows a structured pipeline process.",
        "Core Principle 2: Memory hierarchy optimizes latency vs capacity trade-offs."
      ],
      flashcards: [
        { id: "fc1", subject_id: "custom", topic_name: "Core Concepts", question: "What is the primary function of the CPU control unit?", answer: "The control unit directs operations by decoding instructions and generating control signals.", source_name: "Uploaded Notes", is_mastered: false },
        { id: "fc2", subject_id: "custom", topic_name: "Memory", question: "Differentiate between SRAM and DRAM.", answer: "SRAM is faster and uses flip-flops (used in Cache), while DRAM is denser and requires periodic refresh (used in RAM).", source_name: "Uploaded Notes", is_mastered: false }
      ],
      important_questions: [
        { question: "Explain the 5 stages of a RISC processor pipeline.", answer: "The 5 stages are Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM), and Write-Back (WB).", topic: "Pipelining" }
      ],
      revision_bullet_points: [
        "CPI = Total Clock Cycles / Total Instructions",
        "Cache Miss Types: Compulsory, Capacity, Conflict"
      ],
      exam_focused_questions: [
        "Discuss structural vs data hazards in instruction pipelining and how forwarding mitigates RAW hazards."
      ]
    })
  }

  // Syllabus extraction JSON fallback
  if (lower.includes('extract all topics') || lower.includes('syllabus')) {
    return JSON.stringify({
      topics: [
        { name: "Unit 1: Fundamentals", unit: "Module 1", level: 2, priority: "medium", difficulty: "easy", estimatedHours: 4, subtopics: ["Concepts", "Definitions"] },
        { name: "Unit 2: Core Methods", unit: "Module 2", level: 2, priority: "high", difficulty: "hard", estimatedHours: 8, subtopics: ["Algorithms", "Techniques"] },
        { name: "Unit 3: Applications", unit: "Module 3", level: 2, priority: "high", difficulty: "hard", estimatedHours: 10, subtopics: ["Problem Solving", "Case Studies"] },
        { name: "Unit 4: Advanced Topics", unit: "Module 4", level: 2, priority: "high", difficulty: "hard", estimatedHours: 12, subtopics: ["Optimization", "Analysis"] }
      ],
      totalEstimatedHours: 34,
      summary: "Comprehensive syllabus covering core fundamentals and advanced applications.",
      units: ["Module 1", "Module 2", "Module 3", "Module 4"]
    })
  }

  // Notes analysis JSON fallback
  if (lower.includes('analyze these study notes') || lower.includes('mcqs')) {
    return JSON.stringify({
      summary: "This study material covers essential concepts, definitions, and problem-solving techniques.",
      keyConceptuals: ["Core definitions and principles", "Key operational steps", "Practical trade-offs and edge cases"],
      topics: ["Fundamental Theory", "Practical Methods", "Performance Analysis"],
      mcqs: [
        { question: "Which principle is fundamental to this topic?", options: ["A. Principle 1", "B. Principle 2", "C. Principle 3", "D. Principle 4"], answer: "B. Principle 2" },
        { question: "What is the primary advantage of optimizing this process?", options: ["A. Lower cost", "B. Higher speed and efficiency", "C. Less memory", "D. Easier implementation"], answer: "B. Higher speed and efficiency" }
      ],
      shortAnswers: [
        { question: "State the main objectives of this topic.", answer: "The main objectives are to understand fundamental principles, optimize performance, and apply methods to solve practical problems." }
      ]
    })
  }

  // Chat response fallback
  return `Great! I've noted down your goal. Based on your inputs, I can create a customized day-by-day schedule, prioritize your weak topics, and prepare quizzes for you.

Click **"Generate Study Plan"** below to view your complete schedule! 📚✨`
}

/**
 * Dynamic Question Generator Engine
 * Generates subject & topic specific questions dynamically on every request.
 */
function generateDynamicQuizJSON(prompt: string): string {
  const matchNum = prompt.match(/generate (\d+) quiz questions/i)
  const numQuestions = matchNum ? Math.min(Math.max(parseInt(matchNum[1]), 3), 15) : 5

  const topicMatch = prompt.match(/TOPIC:\s*([^\n]+)/i)
  const subjectMatch = prompt.match(/SUBJECT:\s*([^\n]+)/i)
  const diffMatch = prompt.match(/DIFFICULTY:\s*([^\n]+)/i)

  const topic = topicMatch ? topicMatch[1].trim() : 'General Knowledge'
  const subject = subjectMatch ? subjectMatch[1].trim() : 'General Subject'
  const difficulty = (diffMatch ? diffMatch[1].trim().toLowerCase() : 'medium') as 'easy' | 'medium' | 'hard'

  const questionsBank = getQuestionBankForTopic(subject, topic, difficulty)

  // Shuffle questions and select numQuestions
  const shuffled = [...questionsBank].sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, numQuestions)

  // Ensure options order is randomized for MCQs
  const formattedQuestions = selected.map((q, idx) => {
    if (q.question_type === 'mcq' && q.options) {
      // Extract raw choices
      const rawChoices = q.options.map(opt => opt.replace(/^[A-D]\.\s*/, ''))
      const rawCorrect = q.correct_answer.replace(/^[A-D]\.\s*/, '')

      // Shuffle raw choices
      const shuffledChoices = [...rawChoices].sort(() => Math.random() - 0.5)
      const newOptions = shuffledChoices.map((choice, i) => `${String.fromCharCode(65 + i)}. ${choice}`)
      const correctIdx = shuffledChoices.indexOf(rawCorrect)
      const newCorrect = `${String.fromCharCode(65 + (correctIdx >= 0 ? correctIdx : 0))}. ${rawCorrect}`

      return {
        ...q,
        options: newOptions,
        correct_answer: newCorrect,
        difficulty
      }
    }
    return { ...q, difficulty }
  })

  return JSON.stringify({ questions: formattedQuestions })
}

function getQuestionBankForTopic(subject: string, topic: string, difficulty: string) {
  const key = `${subject.toLowerCase()} ${topic.toLowerCase()}`

  if (key.includes('array') || key.includes('string')) {
    return [
      {
        question_text: `In ${topic}, what is the time complexity of accessing an element by index in a contiguous array?`,
        question_type: "mcq",
        options: ["A. O(1)", "B. O(N)", "C. O(log N)", "D. O(N^2)"],
        correct_answer: "A. O(1)",
        explanation: "Array elements are stored in contiguous memory locations, allowing O(1) direct offset index calculation."
      },
      {
        question_text: `Which algorithmic technique is commonly used to find subsegment sums in arrays in O(1) per query after O(N) preprocessing?`,
        question_type: "mcq",
        options: ["A. Two Pointers", "B. Prefix Sum Array", "C. Binary Search", "D. Monotonic Queue"],
        correct_answer: "B. Prefix Sum Array",
        explanation: "Prefix sum arrays store cumulative sums, enabling subsegment sum P[R] - P[L-1] in O(1) time."
      },
      {
        question_text: `True or False: Searching for an arbitrary value in an unsorted array takes O(N) time in the worst case.`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "True",
        explanation: "Without sorting or indexing, every element must be inspected sequentially."
      },
      {
        question_text: `In ${topic}, the Sliding Window technique reduces nested O(N^2) loops to O(N) time complexity.`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "True",
        explanation: "Sliding Window maintains contiguous sub-array bounds efficiently without re-computing overlap."
      },
      {
        question_text: `What is the worst-case space complexity of Kadane's Algorithm for Maximum Subarray Sum?`,
        question_type: "mcq",
        options: ["A. O(N)", "B. O(1)", "C. O(N log N)", "D. O(N^2)"],
        correct_answer: "B. O(1)",
        explanation: "Kadane's algorithm tracks current max and global max using only a constant O(1) auxiliary space."
      },
      {
        question_text: `Which algorithm rearranges array elements such that all elements less than a pivot come before elements greater than the pivot?`,
        question_type: "mcq",
        options: ["A. Binary Search", "B. Lomuto / Hoare Partition", "C. Bubble Sort", "D. Sliding Window"],
        correct_answer: "B. Lomuto / Hoare Partition",
        explanation: "Partitioning is the key building block of QuickSelect and QuickSort algorithms."
      }
    ]
  }

  if (key.includes('tree') || key.includes('bst')) {
    return [
      {
        question_text: `In ${topic}, what is the worst-case search time complexity in an unbalanced Binary Search Tree?`,
        question_type: "mcq",
        options: ["A. O(1)", "B. O(log N)", "C. O(N)", "D. O(N log N)"],
        correct_answer: "C. O(N)",
        explanation: "An unbalanced BST can degenerate into a single linked list, resulting in O(N) worst-case depth."
      },
      {
        question_text: `Which tree traversal order visits nodes in strictly increasing order for a valid Binary Search Tree?`,
        question_type: "mcq",
        options: ["A. Preorder", "B. Inorder", "C. Postorder", "D. Level-order"],
        correct_answer: "B. Inorder",
        explanation: "Inorder traversal (Left -> Root -> Right) evaluates keys in sorted order for any valid BST."
      },
      {
        question_text: `True or False: In a Complete Binary Tree of height H, all levels except possibly the last are completely filled.`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "True",
        explanation: "By definition, a complete binary tree is completely filled on all levels up to the last, which is filled from left to right."
      },
      {
        question_text: `In an AVL Tree, what is the maximum allowed difference between the heights of left and right subtrees of any node?`,
        question_type: "mcq",
        options: ["A. 0", "B. 1", "C. 2", "D. Unlimited"],
        correct_answer: "B. 1",
        explanation: "AVL balance factor is height(left) - height(right), restricted strictly to {-1, 0, 1}."
      },
      {
        question_text: `Postorder tree traversal visits the root node before visiting any child subtrees.`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "False",
        explanation: "Postorder visits (Left -> Right -> Root), processing children before the parent root node."
      }
    ]
  }

  if (key.includes('graph') || key.includes('bfs') || key.includes('dfs')) {
    return [
      {
        question_text: `Which data structure is fundamentally used to implement Breadth-First Search (BFS) on a ${topic}?`,
        question_type: "mcq",
        options: ["A. Stack", "B. Queue", "C. Heap", "D. Matrix"],
        correct_answer: "B. Queue",
        explanation: "BFS uses a FIFO Queue to visit all adjacent vertices level by level."
      },
      {
        question_text: `What is the time complexity of BFS/DFS on a graph represented using an Adjacency List?`,
        question_type: "mcq",
        options: ["A. O(V * E)", "B. O(V + E)", "C. O(V^2)", "D. O(E^2)"],
        correct_answer: "B. O(V + E)",
        explanation: "Every vertex (V) and edge (E) is visited at most once using an adjacency list representation."
      },
      {
        question_text: `True or False: Dijkstra's shortest path algorithm works correctly on graphs with negative edge weights.`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "False",
        explanation: "Dijkstra assumes non-negative edge weights; Bellman-Ford or SPFA must be used when negative weights exist."
      },
      {
        question_text: `Which algorithm determines Topological Sorting in a Directed Acyclic Graph (DAG)?`,
        question_type: "mcq",
        options: ["A. Prim's Algorithm", "B. Kahn's Algorithm (BFS) / DFS Stack", "C. Floyd-Warshall", "D. Kruskal's Algorithm"],
        correct_answer: "B. Kahn's Algorithm (BFS) / DFS Stack",
        explanation: "Kahn's algorithm uses in-degree counting with a queue to order DAG dependencies."
      },
      {
        question_text: `A cycle in an undirected graph can be detected using a Disjoint Set Union (DSU) data structure.`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "True",
        explanation: "If both endpoints of an edge belong to the same DSU set, adding the edge forms a cycle."
      }
    ]
  }

  if (key.includes('dynamic') || key.includes('dp')) {
    return [
      {
        question_text: `What are the two core conditions required to apply Dynamic Programming to a problem?`,
        question_type: "mcq",
        options: [
          "A. Greedy choice and optimal substructure",
          "B. Overlapping subproblems and optimal substructure",
          "C. Divide and conquer with independent subproblems",
          "D. Linear time complexity and bounded memory"
        ],
        correct_answer: "B. Overlapping subproblems and optimal substructure",
        explanation: "DP optimizes execution by storing memoized solutions to overlapping subproblems."
      },
      {
        question_text: `In Top-Down Dynamic Programming, memoization stores intermediate computed states in a cache table.`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "True",
        explanation: "Top-down recursion with memoization avoids redundant recursive sub-calls."
      },
      {
        question_text: `What is the time complexity of the 0/1 Knapsack problem using Dynamic Programming with N items and capacity W?`,
        question_type: "mcq",
        options: ["A. O(N * W)", "B. O(2^N)", "C. O(N log N)", "D. O(N + W)"],
        correct_answer: "A. O(N * W)",
        explanation: "0/1 Knapsack DP state table has size N x W, computed in pseudo-polynomial O(N * W) time."
      },
      {
        question_text: `Space optimization in DP (such as reducing 2D state table to 1D) is possible when current states depend only on a constant number of previous rows.`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "True",
        explanation: "Rolling arrays reduce space complexity whenever state transitions access only DP[i-1]."
      }
    ]
  }

  // Generic Dynamic Fallback Bank for any Subject/Topic (ML, Physics, Chemistry, Math, etc.)
  return [
    {
      question_text: `Regarding ${topic} in ${subject}, what is the primary fundamental objective of studying this concept?`,
      question_type: "mcq",
      options: [
        `A. To analyze core principles and optimize outcomes in ${topic}`,
        `B. To eliminate all variable dependencies`,
        `C. To replace fundamental theoretical models`,
        `D. To avoid mathematical and structural definitions`
      ],
      correct_answer: `A. To analyze core principles and optimize outcomes in ${topic}`,
      explanation: `Understanding ${topic} allows students to analyze fundamental principles and apply optimal techniques.`
    },
    {
      question_text: `True or False: In ${subject}, mastering ${topic} requires understanding both foundational theory and practical application.`,
      question_type: "true_false",
      options: ["True", "False"],
      correct_answer: "True",
      explanation: `Effective mastery of ${topic} combines theoretical comprehension with active problem-solving practice.`
    },
    {
      question_text: `Which evaluation approach is most effective when analyzing complex scenarios in ${topic}?`,
      question_type: "mcq",
      options: [
        "A. Systematic step-by-step breakdown and verification",
        "B. Random intuition without state tracking",
        "C. Ignoring boundary conditions and constraints",
        "D. Rote memorization without analytical reasoning"
      ],
      correct_answer: "A. Systematic step-by-step breakdown and verification",
      explanation: "A structured, analytical breakdown is the standard procedure for solving complex problems."
    },
    {
      question_text: `When optimizing solutions in ${topic}, trade-offs between efficiency and complexity must be carefully evaluated.`,
      question_type: "true_false",
      options: ["True", "False"],
      correct_answer: "True",
      explanation: "Real-world solutions in ${subject} weigh performance, resource consumption, and structural simplicity."
    },
    {
      question_text: `What is a common pitfall when solving problems in ${topic}?`,
      question_type: "mcq",
      options: [
        "A. Overlooking edge cases and initial boundary conditions",
        "B. Double checking step-by-step calculations",
        "C. Validating intermediate results against expected invariants",
        "D. Reading problem requirements thoroughly"
      ],
      correct_answer: "A. Overlooking edge cases and initial boundary conditions",
      explanation: "Failing to account for boundary conditions or initial constraints is the most frequent cause of errors."
    },
    {
      question_text: `Which strategy best improves long-term retention of ${topic} concepts?`,
      question_type: "mcq",
      options: [
        "A. Active recall, practice testing, and spaced revision",
        "B. Passive reading right before the exam",
        "C. Memorizing answers without working through steps",
        "D. Skipping practice problems entirely"
      ],
      correct_answer: "A. Active recall, practice testing, and spaced revision",
      explanation: "Active recall and spaced repetition are proven learning science techniques for long-term retention."
    }
  ]
}

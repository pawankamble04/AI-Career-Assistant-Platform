export const interviewBank = {
  react: [
    {
      question: "How does React decide when to re-render a component?",
      answer: "React re-renders when state, props, or context used by the component changes. A re-render creates a new virtual tree and React compares it with the previous one before updating the DOM."
    },
    {
      question: "What is the difference between controlled and uncontrolled components?",
      answer: "Controlled components keep form data in React state, while uncontrolled components let the DOM hold the value and are usually accessed through refs."
    }
  ],
  javascript: [
    {
      question: "Explain the difference between `let`, `const`, and `var`.",
      answer: "`let` and `const` are block-scoped, while `var` is function-scoped. `const` prevents reassignment of the binding, but objects assigned to it can still be mutated."
    },
    {
      question: "What is a closure in JavaScript?",
      answer: "A closure is a function that remembers variables from its outer lexical scope even after that outer function has finished executing."
    }
  ],
  css: [
    {
      question: "How do flexbox and grid differ?",
      answer: "Flexbox is best for one-dimensional layouts across a row or column, while grid is designed for two-dimensional layouts with rows and columns."
    }
  ],
  "node.js": [
    {
      question: "Why is Node.js well suited for I/O-heavy applications?",
      answer: "Node.js uses an event-driven, non-blocking model, which allows it to handle many concurrent I/O operations efficiently."
    }
  ],
  express: [
    {
      question: "What is middleware in Express?",
      answer: "Middleware functions run during the request-response cycle and can read or modify the request, response, or terminate the cycle."
    }
  ],
  mongodb: [
    {
      question: "When would you choose MongoDB over a relational database?",
      answer: "MongoDB is useful when the data shape evolves frequently, the schema needs flexibility, or documents map naturally to the application domain."
    }
  ],
  "spring boot": [
    {
      question: "Why is dependency injection central to Spring Boot?",
      answer: "It helps keep classes loosely coupled by letting the framework provide dependencies instead of the class creating them directly."
    }
  ],
  java: [
    {
      question: "What are the main principles of object-oriented programming in Java?",
      answer: "The core principles are encapsulation, inheritance, polymorphism, and abstraction."
    }
  ],
  sql: [
    {
      question: "What is the difference between `WHERE` and `HAVING`?",
      answer: "`WHERE` filters rows before grouping, while `HAVING` filters grouped results after aggregation."
    }
  ],
  python: [
    {
      question: "What are Python lists and dictionaries best used for?",
      answer: "Lists are best for ordered collections, while dictionaries are best for key-value lookups."
    }
  ],
  excel: [
    {
      question: "How would you use `VLOOKUP` or `XLOOKUP` in analysis work?",
      answer: "They help join related datasets by using a shared key to retrieve associated values from another table."
    }
  ],
  "power bi": [
    {
      question: "What makes a Power BI dashboard effective?",
      answer: "It should answer clear business questions, use accurate metrics, and present trends with a readable visual hierarchy."
    }
  ],
  "rest api": [
    {
      question: "What makes an API RESTful?",
      answer: "A RESTful API uses resource-oriented URLs, standard HTTP methods, stateless communication, and meaningful status codes."
    }
  ],
  oop: [
    {
      question: "How does polymorphism improve design?",
      answer: "Polymorphism allows different types to be handled through a shared interface, which reduces coupling and improves extensibility."
    }
  ],
  generic: [
    {
      question: "Tell me about a project where you solved a real user problem.",
      answer: "Structure the answer around the problem, your approach, the technical decisions you made, and the measurable outcome."
    }
  ]
};


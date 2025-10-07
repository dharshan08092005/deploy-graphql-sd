const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

// ===== In-memory data store =====
let tasks = [];

// ===== GraphQL schema =====
const schema = buildSchema(`
  type Task {
    id: ID!
    title: String!
    description: String
    status: String
    createdAt: String
    updatedAt: String
  }

  type Query {
    tasks: [Task]
    task(id: ID!): Task
  }

  type Mutation {
    createTask(title: String!, description: String): Task
    updateTask(id: ID!, title: String, description: String, status: String): Task
    deleteTask(id: ID!): Boolean
  }
`);

// ===== Resolvers =====
const root = {
  tasks: () => tasks,
  task: ({ id }) => tasks.find(t => t.id === id),
  createTask: ({ title, description }) => {
    const newTask = {
      id: uuidv4(),
      title,
      description: description || "",
      status: "TODO",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    tasks.push(newTask);
    return newTask;
  },
  updateTask: ({ id, title, description, status }) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return null;
    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    task.updatedAt = new Date().toISOString();
    return task;
  },
  deleteTask: ({ id }) => {
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return false;
    tasks.splice(index, 1);
    return true;
  },
};

// ===== Middleware =====
app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true, // enable GraphiQL interface
  })
);

const PORT = 4000;
app.listen(PORT, () => console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`));

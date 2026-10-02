import * as pulumi from "@pulumi/pulumi";
import * as docker from "@pulumi/docker";

// -----------------------------------------------------------------------------
// Networks
// -----------------------------------------------------------------------------

const frontend = new docker.Network("voting-app_frontend", {
  name:"voting-app_frontend",
  driver: "overlay",
  labels: [
    {
      label: "com.docker.stack.namespace",
      value: "voting-app",
    },
  ],
});

const backend = new docker.Network("voting-app_backend", {
  name:"voting-app_backend",
  driver: "overlay",
  labels: [
    {
      label: "com.docker.stack.namespace",
      value: "voting-app",
    },
  ],
});

// -----------------------------------------------------------------------------
// Volume
// -----------------------------------------------------------------------------

const dbData = new docker.Volume("voting-app_db-data", {
  name:"voting-app_db-data",
  labels: [
    {
      label: "com.docker.stack.namespace",
      value: "voting-app",
    },
  ],
});

// -----------------------------------------------------------------------------
// Redis
// -----------------------------------------------------------------------------

const redis = new docker.Service("voting-app_redis", {
  name:"voting-app_redis",

  taskSpec: {
    containerSpec: {
      image: "redis:alpine",
    },

    networksAdvanceds: [
      {
        id: frontend.id,
      },
    ],
  },
  labels: [
    {
      label: "com.docker.stack.namespace",
      value: "voting-app",
    },
  ],
});

// -----------------------------------------------------------------------------
// PostgreSQL
// -----------------------------------------------------------------------------

const db = new docker.Service("voting-app_db", {
  name:"voting-app_db",

  taskSpec: {
    containerSpec: {
      image: "postgres:15-alpine",

      env: {
        POSTGRES_USER: "postgres",
        POSTGRES_PASSWORD: "postgres",
      },

      mounts: [
        {
          source: dbData.name,
          target: "/var/lib/postgresql/data",
          type: "volume",
        },
      ],
    },

    networksAdvanceds: [
      {
        id: backend.id,
      },
    ],
  },
  labels: [
    {
      label: "com.docker.stack.namespace",
      value: "voting-app",
    },
  ],
});

// -----------------------------------------------------------------------------
// Vote
// -----------------------------------------------------------------------------

const vote = new docker.Service("voting-app_vote", {
  name:"voting-app_vote",

  taskSpec: {
    containerSpec: {
      image: "dockersamples/examplevotingapp_vote",
    },

    networksAdvanceds: [
      {
        id: frontend.id,
      },
    ],
  },

  mode: {
    replicated: {
      replicas: 2,
    },
  },

  endpointSpec: {
    ports: [
      {
        publishedPort: 8081,
        targetPort: 80,
        protocol: "tcp",
        publishMode: "ingress",
      },
    ],
  },
  labels: [
    {
      label: "com.docker.stack.namespace",
      value: "voting-app",
    },
  ],
});

// -----------------------------------------------------------------------------
// Result
// -----------------------------------------------------------------------------

const result = new docker.Service("voting-app_result", {
  name:"voting-app_result",

  taskSpec: {
    containerSpec: {
      image: "dockersamples/examplevotingapp_result",
    },

    networksAdvanceds: [
      {
        id: backend.id,
      },
    ],
  },

  endpointSpec: {
    ports: [
      {
        publishedPort: 8082,
        targetPort: 80,
        protocol: "tcp",
        publishMode: "ingress",
      },
    ],
  },
  labels: [
    {
      label: "com.docker.stack.namespace",
      value: "voting-app",
    },
  ],
});

// -----------------------------------------------------------------------------
// Worker
// -----------------------------------------------------------------------------

const worker = new docker.Service("voting-app_worker", {
  name:"voting-app_worker",

  taskSpec: {
    containerSpec: {
      image: "dockersamples/examplevotingapp_worker",
    },

    networksAdvanceds: [
      {
        id: frontend.id,
      },
      {
        id: backend.id,
      },
    ],
  },

  mode: {
    replicated: {
      replicas: 2,
    },
  },
  labels: [
    {
      label: "com.docker.stack.namespace",
      value: "voting-app",
    },
  ],
});

// -----------------------------------------------------------------------------
// Outputs
// -----------------------------------------------------------------------------

export const frontendNetwork = frontend.name;
export const backendNetwork = backend.name;

export const redisService = redis.name;
export const dbService = db.name;
export const voteService = vote.name;
export const resultService = result.name;
export const workerService = worker.name;

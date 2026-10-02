# Learning Pulumi

Repo exists because I wanted to learn Pulumi with Docker Swarm

`index.ts` is a Pulumi program implementing the [example voting app](https://github.com/dockersamples/example-voting-app/blob/main/docker-stack.yml) swarm stack using Pulumi

The com.docker.stack.namespace is added to all resources so Docker CLI (and Portainer) think its a native Docker Stack

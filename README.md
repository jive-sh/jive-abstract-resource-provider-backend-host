# jive-abstract-resource-provider-backend-host

The Jive resource provider for backend hosts. It defines what every backend host looks like to Jive: its resource
types (the servers an organization's code runs on, and the deployments that bind a job's code to them), the fields each
one takes and returns, the permissions a grant can give on it, and the functions a connector exposes for it. A
connector for a real system, such as `jive-connector-convex` or `jive-connector-cloudflare`, implements it, so an
organization's deploys reach every backend host the same way, and the Jive app shows the same names for these
resources on every backend host connector's page.

This package is a library with no sign-in and no CLI. Signing in, the gate that checks every call, and the
`jive-connector` CLI that builds a connector belong to
[jive-abstract-connector](https://github.com/jive-sh/jive-abstract-connector), which defines `defineProvider` and
`defineConnector`.

## Resource types

| Type | Label | Module | Is | Permissions |
| --- | --- | --- | --- | --- |
| `server` | Servers | `servers` | A server an organization's code runs on, managed by the host or self-hosted | `deploy` (get), `administer` (create, list, update, remove) |
| `deployment` | Deployments | `deployments` | A named deployment binding one job's code and storage to an account on the host | `deploy` (get), `administer` (create, list, update, remove) |

The package exports two providers of kind `backend-host`. `backendHost` has servers only. `backendHostWithDeployments`
has servers and deployments, for a host whose code runs as named deployments. A managed server is the host's, in its own
account; a self-hosted one is a person's, reached at their address with the admin key their connection holds. Only the
connector holds either, and a job gets at most one short-lived deploy key for one server. A server's id is its
organization's name.

A workflow declares a named `server` or `deployment` and the permissions it needs. Its organization binds the
name to an instance on its own backend host connector. A CI job needs its own deploy grant to obtain a credential.

The definition is in `src/internal/public/backend-host.ts`.

## Implementing it

A connector lists one of these providers with every other provider its account offers, under one sign-in:

```ts
import { defineConnector } from "jive-abstract-connector";
import { backendHost } from "jive-abstract-resource-provider-backend-host";

export const connector = defineConnector({ providers: [backendHost], system });
```

Its component then exposes `BackendHostComponentApi` (or `BackendHostDeploymentComponentApi` for
`backendHostWithDeployments`), and the connector's build fails when the component's functions differ from it.

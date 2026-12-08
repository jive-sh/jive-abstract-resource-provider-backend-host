# jive-abstract-connector-backend-host

The Jive abstract for backend hosts: servers, managed or self-hosted. It declares the provider's resource types, each with its CRUD functions, and
builds a connector's contract from them. A connector, a `jive-connector-*` package that depends on this one, extends
it: a Convex component exposing `BackendHostComponentApi`, plus its connect code
([jive-abstract-connector](https://github.com/jive-sh/jive-abstract-connector)).

The definition is in `src/internal/public/backend-host.ts`. A connector's scaffold writes its functions and validators from
it, and its build fails when the component differs from the contract.

## Deployment resources

Connectors with deployment targets implement `backendHostWithDeployments` and
`BackendHostDeploymentComponentApi` under the existing `backend-host` kind.
The server-only contract remains available to existing connectors.

A deployment names one provider account, its immutable compute target, and
its immutable storage targets. A single `deployment:deploy` grant covers the
binding. The connector checks the bound provider IDs before it issues a
credential. Changing targets requires a new binding and grant.

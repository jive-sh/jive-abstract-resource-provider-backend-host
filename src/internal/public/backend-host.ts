import { v } from "convex/values";
import { defineProvider, defineResourceType, segmentedId, type ProviderComponentApi } from "jive-abstract-connector";

const serverId = segmentedId({ parts: [{ name: "name", allowed: /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,62})$/ }], ignoresCase: true, reach: "name" });

/** Hosted by the provider in a region it chooses, or run by its person at an address they give. */
const hosting = v.union(
  v.object({ kind: v.literal("managed"), region: v.string() }),
  v.object({ kind: v.literal("selfHosted"), url: v.string() }),
);

/**
 * A backend host: the servers an organization's code runs on. A managed server is the provider's, in the provider's own
 * account; a self-hosted one is a person's, reached at their address with the admin key their connection holds. Only
 * the connector holds either, and a job gets at most one deploy key for one server, short-lived. A server's id is its
 * organization's name.
 */
export const backendHost = defineProvider({
  kind: "backend-host",
  resourceTypes: {
    server: defineResourceType({
      module: "servers",
      label: "Servers",
      description: "Servers an organization's code runs on, managed by the host or self-hosted",
      spec: v.object({ name: v.string(), hosting }),
      resource: v.object({ id: v.string(), name: v.string(), url: v.string(), hosting: v.union(v.literal("managed"), v.literal("selfHosted")) }),
      changes: v.object({}),
      parent: v.object({}),
      id: serverId,
      createdIn: { id: serverId, read: ({ name }) => serverId.ofParts({ name }), write: (spec, { parts }) => ({ ...spec, name: parts["name"]! }) },
      listedIn: { id: null, read: () => "everything", write: (parent) => parent },
      idAfter: () => "unchanged",
      permissions: ["deploy", "administer"],
      requires: { create: "administer", get: "deploy", list: "administer", update: "administer", remove: "administer" },
      operations: {},
    }),
  },
});

/** The functions a backend host connector exposes, as the build checks them. */
export type BackendHostComponentApi<Name extends string | undefined = string | undefined> = ProviderComponentApi<typeof backendHost, Name>;

const deploymentId = segmentedId({
  parts: [{ name: "name", allowed: /^[a-z0-9](?:[a-z0-9-]{0,62})$/ }],
  ignoresCase: true,
  reach: "name",
});

const target = v.object({ type: v.string(), immutableId: v.string() });
const deploymentSpec = v.object({
  name: v.string(),
  accountId: v.string(),
  compute: target,
  storage: v.array(target),
});

/** A named deployment binds one job's code and backing storage targets to a provider account. */
export const backendHostWithDeployments = defineProvider({
  ...backendHost,
  resourceTypes: {
    ...backendHost.resourceTypes,
    deployment: defineResourceType({
      module: "deployments",
      label: "Deployments",
      description: "Named deployments that bind one job's code and storage to an account on the host",
      spec: deploymentSpec,
      resource: v.object({ id: v.string(), ...deploymentSpec.fields }),
      changes: v.object({}),
      parent: v.object({}),
      id: deploymentId,
      createdIn: {
        id: deploymentId,
        read: ({ name }) => deploymentId.ofParts({ name }),
        write: (spec, { parts }) => ({ ...spec, name: parts["name"]! }),
      },
      listedIn: { id: null, read: () => "everything", write: (parent) => parent },
      idAfter: () => "unchanged",
      permissions: ["deploy", "administer"],
      requires: { create: "administer", get: "deploy", list: "administer", update: "administer", remove: "administer" },
      operations: {},
    }),
  },
});

export type BackendHostDeploymentComponentApi<Name extends string | undefined = string | undefined> =
  ProviderComponentApi<typeof backendHostWithDeployments, Name>;

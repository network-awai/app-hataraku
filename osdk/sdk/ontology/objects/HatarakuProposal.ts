import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace HatarakuProposal {
  export type PropertyKeys =
    | 'answer'
    | 'apps'
    | 'cpuPercent'
    | 'diskPercent'
    | 'proposalId'
    | 'proposedAt'
    | 'ramPercent'
    | 'scope'
    | 'transferGBMonth'
    | 'validUntil'
    | 'widens';

  export type Links = {};

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Answer'
     */
    readonly answer: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Apps'
     */
    readonly apps: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CpuPercent'
     */
    readonly cpuPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DiskPercent'
     */
    readonly diskPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProposalId'
     */
    readonly proposalId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ProposedAt'
     */
    readonly proposedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RamPercent'
     */
    readonly ramPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Scope'
     */
    readonly scope: $PropType['string'][] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TransferGBMonth'
     */
    readonly transferGBMonth: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidUntil'
     */
    readonly validUntil: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Widens'
     */
    readonly widens: $PropType['string'][] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<HatarakuProposal, HatarakuProposal.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof HatarakuProposal.Props = keyof HatarakuProposal.Props,
  > = $Osdk.Instance<HatarakuProposal, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof HatarakuProposal.Props = keyof HatarakuProposal.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface HatarakuProposal extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'HatarakuProposal';
  primaryKeyApiName: 'proposalId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: HatarakuProposal.ObjectSet;
    props: HatarakuProposal.Props;
    linksType: HatarakuProposal.Links;
    strictProps: HatarakuProposal.StrictProps;
    requiredProps: 'proposalId';
    apiName: 'HatarakuProposal';
    description: 'A wider delegation that was proposed and waits for the person. Only a new passkey signature can make it real.';
    displayName: 'Hataraku Proposal';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: '';
    primaryKeyApiName: 'proposalId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Answer'
       */
      answer: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Apps'
       */
      apps: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CpuPercent'
       */
      cpuPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DiskPercent'
       */
      diskPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProposalId'
       */
      proposalId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProposedAt'
       */
      proposedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RamPercent'
       */
      ramPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Scope'
       */
      scope: $PropertyDef<'string', 'nullable', 'array'>;
      /**
       *   property status: active
       *
       *   display name: 'TransferGBMonth'
       */
      transferGBMonth: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidUntil'
       */
      validUntil: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Widens'
       */
      widens: $PropertyDef<'string', 'nullable', 'array'>;
    };
    rid: 'ri.HatarakuProposal';
    status: 'ACTIVE';
    titleProperty: 'proposalId';
    type: 'object';
    visibility: undefined;
  };
}

export const HatarakuProposal = {
  type: 'object',
  apiName: 'HatarakuProposal',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'proposalId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.HatarakuProposal',
  },
} satisfies HatarakuProposal & { internalDoNotUseMetadata: { rid: string } } as HatarakuProposal;

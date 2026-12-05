import { v, type ObjectType } from "convex/values";

export const brandingFields = {
  slug: v.string(),
  displayName: v.string(),
  shortName: v.optional(v.string()),
  logoMark: v.optional(v.string()),
  primaryColor: v.optional(v.string()),
  secondaryColor: v.optional(v.string()),
  emailMode: v.optional(v.union(v.literal("platform"), v.literal("org_sender"))),
  senderName: v.optional(v.string()),
  senderEmail: v.optional(v.string()),
  senderReplyTo: v.optional(v.string()),
};

export type BrandingFields = ObjectType<typeof brandingFields>;

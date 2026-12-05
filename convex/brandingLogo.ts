"use node";

import sharp from "sharp";
import { ConvexError, v } from "convex/values";
import { LOGO_MAX_BYTES, LOGO_MAX_EDGE } from "../lib/branding-logo";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { brandingFields } from "./lib/brandingFields";
import { requireOrgId } from "./lib/org";

export const save = action({
  args: {
    expectedOrgId: v.string(),
    branding: v.object(brandingFields),
    logo: v.optional(v.union(v.bytes(), v.string(), v.null())),
  },
  handler: async (ctx, { expectedOrgId, branding, logo }): Promise<void> => {
    const orgId = await requireOrgId(ctx);
    if (expectedOrgId !== orgId) {
      throw new ConvexError("The active organization changed. Reopen Branding Settings and try again.");
    }

    let logoStorageId: Id<"_storage"> | undefined;
    if (logo instanceof ArrayBuffer) {
      try {
        if (logo.byteLength > LOGO_MAX_BYTES) throw new Error("Image is too large.");
        const image = sharp(logo, { limitInputPixels: LOGO_MAX_EDGE ** 2 });
        const { format, width, height, pages } = await image.metadata();
        if (
          format !== "webp" || !width || !height ||
          Math.max(width, height) > LOGO_MAX_EDGE || (pages ?? 1) > 1
        ) {
          throw new Error("Invalid logo format or dimensions.");
        }
        await image.raw().toBuffer();
      } catch {
        throw new ConvexError("Choose a valid WebP logo under 1 MB and up to 1024 pixels per side.");
      }
      logoStorageId = await ctx.storage.store(new Blob([logo], { type: "image/webp" }));
    }

    try {
      await ctx.runMutation(internal.orgBranding.saveWithLogo, {
        orgId,
        branding,
        logoChange: logoStorageId
          ? { storageId: logoStorageId }
          : typeof logo === "string" ? { url: logo } : logo === null ? null : undefined,
      });
    } catch (error) {
      if (logoStorageId) await ctx.storage.delete(logoStorageId);
      throw error;
    }
  },
});

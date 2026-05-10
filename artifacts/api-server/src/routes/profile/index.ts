import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import { db, userProfilesTable } from "@workspace/db";
import { UpsertProfileBody, GetProfileResponse, UpsertProfileResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.clerkUserId = userId;
  next();
}

// GET /profile
router.get("/profile", requireAuth, async (req: any, res): Promise<void> => {
  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkUserId, req.clerkUserId));

  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json(GetProfileResponse.parse(profile));
});

// POST /profile
router.post("/profile", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = UpsertProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { organisationName, fullName, age, location, mobileNumber } = parsed.data;

  const [existing] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkUserId, req.clerkUserId));

  let profile;
  if (existing) {
    [profile] = await db
      .update(userProfilesTable)
      .set({ organisationName, fullName, age, location, mobileNumber, updatedAt: new Date() })
      .where(eq(userProfilesTable.clerkUserId, req.clerkUserId))
      .returning();
  } else {
    [profile] = await db
      .insert(userProfilesTable)
      .values({ clerkUserId: req.clerkUserId, organisationName, fullName, age, location, mobileNumber })
      .returning();
  }

  res.json(UpsertProfileResponse.parse(profile));
});

export default router;

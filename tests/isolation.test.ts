import { describe, it, expect, afterAll } from "vitest";
import { serviceDb, withStoreContext } from "@elaviko/db";

describe("Tenant isolation (RLS)", () => {
  let storeA: string;
  let storeB: string;
  let userA: string;
  let userB: string;

  afterAll(async () => {
    if (storeA) {
      await serviceDb.store.delete({ where: { id: storeA } }).catch(() => {});
    }
    if (storeB) {
      await serviceDb.store.delete({ where: { id: storeB } }).catch(() => {});
    }
    await serviceDb.$disconnect();
  });

  it("creates two stores and isolates VendorUser reads via store context", async () => {
    const suffix = Date.now().toString(36);
    const graceEnds = new Date(Date.now() + 30 * 86400000);

    const a = await serviceDb.store.create({
      data: {
        slug: `rls-test-a-${suffix}`,
        name: "RLS Test A",
        businessType: "retail",
        graceEndsAt: graceEnds,
      },
    });
    const b = await serviceDb.store.create({
      data: {
        slug: `rls-test-b-${suffix}`,
        name: "RLS Test B",
        businessType: "retail",
        graceEndsAt: graceEnds,
      },
    });
    storeA = a.id;
    storeB = b.id;

    const ua = await serviceDb.vendorUser.create({
      data: {
        storeId: storeA,
        email: `rls-a-${suffix}@elaviko.local`,
        name: "Owner A",
        passwordHash: "x",
      },
    });
    const ub = await serviceDb.vendorUser.create({
      data: {
        storeId: storeB,
        email: `rls-b-${suffix}@elaviko.local`,
        name: "Owner B",
        passwordHash: "x",
      },
    });
    userA = ua.id;
    userB = ub.id;

    const seenByA = await withStoreContext(storeA, (tx) =>
      tx.vendorUser.findMany({ where: { storeId: storeA } }),
    );
    const seenByB = await withStoreContext(storeB, (tx) =>
      tx.vendorUser.findMany({ where: { storeId: storeB } }),
    );

    expect(seenByA.map((u) => u.id)).toEqual([userA]);
    expect(seenByB.map((u) => u.id)).toEqual([userB]);
  });
});
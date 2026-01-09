import { createServerFn } from "@tanstack/react-start";
import prisma from "@/lib/prisma";
import type { CreateAddressInput } from "@/types";
import { City } from "@prisma/client";

// Get user's addresses
export const getUserAddresses = createServerFn({ method: "GET" })
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data }) => {
    const { userId } = data;

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });

    return addresses;
  });

// Get single address
export const getAddress = createServerFn({ method: "GET" })
  .inputValidator((data: { id: string; userId: string }) => data)
  .handler(async ({ data }) => {
    const { id, userId } = data;

    const address = await prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      throw new Error("Address not found");
    }

    if (address.userId !== userId) {
      throw new Error("You don't have access to this address");
    }

    return address;
  });

// Create address
export const createAddress = createServerFn({ method: "POST" })
  .inputValidator((data: CreateAddressInput & { userId: string }) => data)
  .handler(async ({ data }) => {
    const { userId, isDefault, ...addressData } = data;

    // If this is the default address, unset other defaults
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Check if this is the user's first address
    const existingCount = await prisma.address.count({
      where: { userId },
    });

    const address = await prisma.address.create({
      data: {
        userId,
        firstName: addressData.firstName,
        lastName: addressData.lastName,
        phone: addressData.phone,
        streetAddress: addressData.streetAddress,
        apartment: addressData.apartment,
        city: addressData.city as City,
        neighborhood: addressData.neighborhood,
        deliveryRef: addressData.deliveryRef,
        label: addressData.label,
        isDefault: isDefault || existingCount === 0, // First address is always default
      },
    });

    return address;
  });

// Update address
export const updateAddress = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      userId: string;
      label?: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      streetAddress?: string;
      apartment?: string;
      city?: string;
      neighborhood?: string;
      deliveryRef?: string;
      isDefault?: boolean;
    }) => data
  )
  .handler(async ({ data }) => {
    const { id, userId, isDefault, ...updateData } = data;

    // Verify ownership
    const existingAddress = await prisma.address.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!existingAddress) {
      throw new Error("Address not found");
    }

    if (existingAddress.userId !== userId) {
      throw new Error("You don't have permission to edit this address");
    }

    // If setting as default, unset other defaults
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true, id: { not: id } },
        data: { isDefault: false },
      });
    }

    // Filter out undefined values
    const cleanData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        cleanData[key] = value;
      }
    }

    if (isDefault !== undefined) {
      cleanData.isDefault = isDefault;
    }

    const address = await prisma.address.update({
      where: { id },
      data: cleanData,
    });

    return address;
  });

// Delete address
export const deleteAddress = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; userId: string }) => data)
  .handler(async ({ data }) => {
    const { id, userId } = data;

    // Verify ownership
    const existingAddress = await prisma.address.findUnique({
      where: { id },
      select: { userId: true, isDefault: true },
    });

    if (!existingAddress) {
      throw new Error("Address not found");
    }

    if (existingAddress.userId !== userId) {
      throw new Error("You don't have permission to delete this address");
    }

    await prisma.address.delete({
      where: { id },
    });

    // If deleted address was default, set another as default
    if (existingAddress.isDefault) {
      const nextAddress = await prisma.address.findFirst({
        where: { userId },
        orderBy: { createdAt: "desc" },
      });

      if (nextAddress) {
        await prisma.address.update({
          where: { id: nextAddress.id },
          data: { isDefault: true },
        });
      }
    }

    return { success: true };
  });

// Set address as default
export const setDefaultAddress = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; userId: string }) => data)
  .handler(async ({ data }) => {
    const { id, userId } = data;

    // Verify ownership
    const existingAddress = await prisma.address.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!existingAddress) {
      throw new Error("Address not found");
    }

    if (existingAddress.userId !== userId) {
      throw new Error("You don't have permission to modify this address");
    }

    // Unset all other defaults and set this one
    await prisma.$transaction([
      prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      }),
      prisma.address.update({
        where: { id },
        data: { isDefault: true },
      }),
    ]);

    return { success: true };
  });

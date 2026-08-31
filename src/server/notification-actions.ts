"use server";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function getNotificationsAction() {
  const session = await getSession();
  
  if (!session.isLoggedIn || !session.userId) {
    return { notifications: [] };
  }

  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 20
    });
    return { notifications };
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    return { notifications: [] };
  }
}

export async function markNotificationAsReadAction(id: string) {
  const session = await getSession();
  
  if (!session.isLoggedIn || !session.userId) {
    return { success: false };
  }

  try {
    await prisma.notification.updateMany({
      where: { id, userId: session.userId },
      data: { isRead: true }
    });
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function markAllNotificationsAsReadAction() {
  const session = await getSession();
  
  if (!session.isLoggedIn || !session.userId) {
    return { success: false };
  }

  try {
    await prisma.notification.updateMany({
      where: { userId: session.userId, isRead: false },
      data: { isRead: true }
    });
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

import { useEffect, useState, useCallback } from "react";
import { getSupabaseClient } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

// Hook for subscribing to order status changes
export function useOrderStatus(orderId: string | undefined) {
  const [status, setStatus] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!orderId) return;

    const supabase = getSupabaseClient();
    let channel: RealtimeChannel;

    const setupSubscription = async () => {
      channel = supabase
        .channel(`order:${orderId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "orders",
            filter: `id=eq.${orderId}`,
          },
          (payload) => {
            if (payload.new && "status" in payload.new) {
              setStatus(payload.new.status as string);
            }
          }
        )
        .subscribe((status) => {
          setIsConnected(status === "SUBSCRIBED");
        });
    };

    setupSubscription();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [orderId]);

  return { status, isConnected };
}

// Hook for subscribing to item like count changes
export function useItemLikeCount(itemId: string | undefined) {
  const [likeCount, setLikeCount] = useState<number>(0);

  useEffect(() => {
    if (!itemId) return;

    const supabase = getSupabaseClient();
    let channel: RealtimeChannel;

    const setupSubscription = async () => {
      channel = supabase
        .channel(`item-likes:${itemId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "likes",
            filter: `item_id=eq.${itemId}`,
          },
          async () => {
            // Refetch the count when likes change
            const { count } = await supabase
              .from("likes")
              .select("*", { count: "exact", head: true })
              .eq("item_id", itemId);

            if (count !== null) {
              setLikeCount(count);
            }
          }
        )
        .subscribe();
    };

    setupSubscription();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [itemId]);

  return likeCount;
}

// Hook for subscribing to new items (home feed)
export function useNewItems(callback: (item: unknown) => void) {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseClient();

    const channel = supabase
      .channel("new-items")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "items",
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe((status) => {
        setIsConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [callback]);

  return { isConnected };
}

// Generic hook for presence (online users, typing indicators, etc.)
export function usePresence<T extends Record<string, unknown>>(
  channelName: string,
  userState: T
) {
  const [presenceState, setPresenceState] = useState<Record<string, T[]>>({});

  useEffect(() => {
    const supabase = getSupabaseClient();

    const channel = supabase
      .channel(channelName)
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<T>();
        setPresenceState(state);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track(userState);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [channelName, userState]);

  return presenceState;
}

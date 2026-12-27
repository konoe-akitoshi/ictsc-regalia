import {
  decodeVAPIDPublicKey,
  fetchWebPushConfig,
  registerWebPush,
  unregisterWebPush,
  webPushStatus,
  type WebPushStatus,
} from "~/features/web-push";

/** This browser's notifications, and the switch that turns them on and off. */
export function useWebPush() {
  const { data: config, error: configError } = useAsyncData(
    "web-push-config",
    fetchWebPushConfig,
  );
  const supported = ref(false);
  const status = ref<WebPushStatus>("unsubscribed");
  const denied = ref(false);
  const busy = ref(false);
  const error = ref<unknown>();

  onMounted(async () => {
    supported.value =
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;
    if (!supported.value) return;
    denied.value = Notification.permission === "denied";
    const registration = await navigator.serviceWorker.getRegistration("/");
    status.value = webPushStatus(
      await registration?.pushManager.getSubscription(),
    );
  });

  async function enable() {
    const key = config.value?.vapid_public_key;
    if (!config.value?.enabled || !key) return;
    const permission = await Notification.requestPermission();
    denied.value = permission === "denied";
    // Closing the browser's question without an answer is not an error.
    if (permission !== "granted") return;
    await navigator.serviceWorker.register("/web-push-sw.js", { scope: "/" });
    // subscribe() は有効化済みの Service Worker が必要。登録直後は installing のため待つ。
    const registration = await navigator.serviceWorker.ready;
    const result = await registerWebPush(
      registration.pushManager,
      decodeVAPIDPublicKey(key),
    );
    status.value = result.status;
    error.value = result.error;
  }

  async function disable() {
    const registration = await navigator.serviceWorker.getRegistration("/");
    status.value = registration
      ? await unregisterWebPush(registration.pushManager)
      : "unsubscribed";
  }

  async function run(action: () => Promise<void>) {
    busy.value = true;
    error.value = undefined;
    try {
      await action();
    } catch (e) {
      error.value = e;
    } finally {
      busy.value = false;
    }
  }

  const state = computed(() => ({
    status: status.value,
    supported: supported.value,
    denied: denied.value,
    serverEnabled: config.value?.enabled,
    busy: busy.value,
    error: error.value ?? configError.value ?? undefined,
  }));
  return { state, enable: () => run(enable), disable: () => run(disable) };
}
export type WebPushState = ReturnType<typeof useWebPush>["state"]["value"];

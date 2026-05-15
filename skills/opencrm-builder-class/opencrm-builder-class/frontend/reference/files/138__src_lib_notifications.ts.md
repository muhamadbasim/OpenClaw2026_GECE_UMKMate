# Frontend Source Reference - src/lib/notifications.ts

Original source path: `apps/frontend/src/lib/notifications.ts`
Line count: 23
SHA-256: `f9160aa20d72e40acce6b9b2c47dde9e0571f103e38ddf0013f2b3f9dda9fcab`

Use this file as an exact source-shape reference when rebuilding the matching frontend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````ts
export const playNotificationSound = (allowed: boolean) => {
	if (!allowed) return

	const audio = new Audio('/sounds/notification.mp3')
	audio.play().catch((e) => console.error('Error playing sound', e))
}

export const requestNotificationPermission = async () => {
	if (!('Notification' in window)) return 'denied'
	const permission = await Notification.requestPermission()
	return permission
}

export const sendBrowserNotification = (title: string, body: string) => {
	if (Notification.permission === 'granted' && document.hidden) {
		new Notification(title, {
			body,
			icon: '/icon.png', // Ensure you have an icon or use default
			// silent: true // if we handle sound separately
		})
	}
}

````

import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { Elysia } from 'elysia'
import prisma from './lib/prisma'

export const auth = betterAuth({
	baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3010',
	basePath: '/auth',
	database: prismaAdapter(prisma, {
		provider: 'postgresql',
	}),
	advanced: {
		database: {
			generateId: () => crypto.randomUUID(),
		},
	},
	onAPIError: {
		throw: true,
	},
	user: {
		modelName: 'users',
		fields: {
			image: 'avatar_url',
			createdAt: 'created_at',
			updatedAt: 'updated_at',
		},
	},
	session: {
		modelName: 'session',
		expiresIn: 60 * 60 * 24 * 7,
		updateAge: 60 * 60 * 24,
	},
	account: {
		modelName: 'account',
	},
	verification: {
		modelName: 'verification',
	},
	emailAndPassword: {
		enabled: true,
		autoSignInAfterRegistration: true,
	},
	trustedOrigins: [
		...(process.env.FRONTEND_URL
			? process.env.FRONTEND_URL.split(',').flatMap((u) =>
					/^https?:\/\//i.test(u.trim())
						? [u.trim()]
						: [`https://${u.trim()}`, `http://${u.trim()}`],
				)
			: ['http://localhost:3005']),
		...(process.env.TUNNEL_FE_HOST
			? [`https://${process.env.TUNNEL_FE_HOST}`, `http://${process.env.TUNNEL_FE_HOST}`]
			: []),
		'http://localhost:3005',
		'http://localhost:3006',
	],
	plugins: [],
})

const betterAuthView = async (request: Request) => {
	const BETTER_AUTH_ACCEPT_METHODS = ['POST', 'GET']
	if (BETTER_AUTH_ACCEPT_METHODS.includes(request.method)) {
		try {
			return await auth.handler(request)
		} catch (e: any) {
			console.error('[AUTH ERROR]', e?.message)
			console.error('[AUTH ERROR STACK]', e?.stack?.substring(0, 500))
			console.error('[AUTH ERROR META]', JSON.stringify(e?.meta))
			return Response.json(
				{
					message: e?.message || 'Auth error',
					code: 'AUTH_ERROR',
					meta: e?.meta,
				},
				{ status: 500 },
			)
		}
	} else {
		return Response.json({ message: 'Method Not Allowed' }, { status: 405 })
	}
}

export const betterAuthPlugin = new Elysia({ name: 'better-auth' }).mount(
	betterAuthView,
)

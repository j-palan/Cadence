import { config } from 'dotenv'
import { Redis } from '@upstash/redis'

config({ path: '.env.local', quiet: true })

async function main() {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    throw new Error('Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.')
  }

  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
    signal: () => AbortSignal.timeout(15_000),
    retry: false,
  })
  if (await redis.ping() !== 'PONG') throw new Error('Unexpected Redis response.')
  console.log('Redis health check passed (PONG).')
}

main().catch(() => {
  // Do not print connection details or credentials from SDK errors in CI logs.
  console.error('Redis health check failed. Check connectivity and the Upstash credentials.')
  process.exitCode = 1
})
